"""Owner stats (10 Nov 2026): the app's numbers for Khalihan Admin → 📊 आँकड़े.

Every hour (twice a day until Admin 1.49, 8 Dec 2026; by hand: Actions →
"Owner stats" → Run workflow) this reads

  • Google Play's own reports (installs, uninstalls, versions, rating,
    crashes) from Play's Cloud Storage bucket — Google posts them 3–7 days
    late, a month per CSV file;
  • Google Analytics for Firebase (what the app itself records: active
    users, new users, which screens and features, which crops, districts,
    languages, app versions; from 1.49 also who is using it right now,
    today by the hour, where new people came from, notifications, who comes
    back, uninstalls) through the Analytics Data API;
  • Google Play reviews from the last 7 days (stars and words — never the
    reviewer's name) through the Play Developer API;

and saves one document, owner_stats/latest, which only the owner can read
(firestore.rules). Counts only — never a name, phone or device id.

This repository is public, so nothing here prints a number: the log says
only whether each part worked and, if not, what the owner has to do.

Setup (owner, once): give the service account in FIREBASE_SERVICE_ACCOUNT
  1. Play Console → Users and permissions → invite its email with the app
     permission "View app information and download bulk reports";
  2. Google Analytics → the Khalihan property → Property access management →
     add the same email as Editor (Editor only so this job can add the
     "crop / district / state / language" fields once — it changes nothing
     else);
  3. Google Cloud (the Firebase project) → turn on "Google Analytics Data
     API" and "Google Analytics Admin API" (and "Google Play Android
     Developer API" for the reviews);
  4. for the reviews: Play Console → the same service account → app
     permission "Reply to reviews";
and set the repository variable PLAY_BUCKET to Play's "Cloud Storage URI"
(Play Console → Download reports → Statistics → Copy Cloud Storage URI).
"""
import csv
import datetime as dt
import io
import json
import os
import sys
from urllib.parse import quote

PACKAGE = "in.khalihan.app"
LAUNCH_FROM = "2026-11-07"  # the ads began; the 1,000 farmers are counted from here
DAYS = 60  # how many days the daily charts keep

# What the app records (lib/services/insights.dart) that needs a named
# field in Analytics before it can be counted: parameter → scope.
CUSTOM_DIMENSIONS = {
    "crop": ("EVENT", "Crop", "Crop opened, pinned, alert or target (app)"),
    "what": ("EVENT", "Shared what", "What was shared (app)"),
    "from": ("EVENT", "Day voice from", "आज का भाव सुनें — from Home or the morning notification (app)"),
    "state": ("USER", "State", "The farmer's chosen state (app)"),
    "district": ("USER", "District", "The farmer's chosen district (app)"),
    "language": ("USER", "App language", "The language chosen in the app (app)"),
    "code": ("EVENT", "Why prices failed", "prices_failed reason from v1.0.7: no_feed, fs_unavailable… (app)"),
    # v1.0.7 "ऐप तैयार करें" — created ahead, since Analytics never counts backwards.
    "step": ("EVENT", "Guide step", "Setup guide step: prices, district, location, notifications (app)"),
    "result": ("EVENT", "Guide result", "Setup guide result: done, denied, skipped, settings, retry, gps, manual (app)"),
    "loc": ("USER", "Location allowed", "Phone location for Khalihan: on, off, denied, denied_forever (app)"),
    "notif": ("USER", "Notifications allowed", "Notifications for Khalihan: on, off (app)"),
    # v1.0.9, for Rakhwala (17 Nov 2026) — created ahead, since Analytics
    # never counts backwards. Kinds and reasons only, never a value.
    "site": ("EVENT", "Gov site", "Government site or form id: pmkisan, pmfby, mahadbt… (app)"),
    "secs": ("EVENT", "Seconds taken", "How long it took: 0-2, 2-5, 5-10, 10-20, 20-60, 60+ (app)"),
    "mins": ("EVENT", "Minutes on page", "Minutes on a government site: 0-1, 1-3, 3-10, 10-30, 30+ (app)"),
    "why": ("EVENT", "Why", "Why it failed: refused, down, none, big, kind, no_option… (app)"),
    "stuck": ("EVENT", "Form stuck at", "Box kinds the site would not take, as kind:reason (app)"),
    "made": ("EVENT", "Paper made", "A paper for a site: as_is, jpg, pdf, page (app)"),
    "ok": ("EVENT", "OK", "yes / no (app)"),
    "up": ("EVENT", "Papers", "Papers to upload or given on a form (app)"),
    "kind": ("EVENT", "Answer kind", "Kind of Khalihan AI answer (app)"),
    "cloud": ("EVENT", "Cloud", "Did Gemini help: yes / no (app)"),
    "via": ("EVENT", "Asked by", "voice / typed / tile (app)"),
}

BLANK = ("", "(not set)", "(other)")

SCOPES = [
    "https://www.googleapis.com/auth/analytics.readonly",
    "https://www.googleapis.com/auth/analytics.edit",
    "https://www.googleapis.com/auth/devstorage.read_only",
    "https://www.googleapis.com/auth/androidpublisher",
]


class Problem(Exception):
    """A step that failed in a way the owner can fix: code + a short hint."""

    def __init__(self, code, hint=""):
        super().__init__(code)
        self.code = code
        self.hint = hint


# ── small helpers (tested in tools/test_owner_stats.py) ─────────────────

def decode_csv(raw):
    """Play's CSV files are UTF-16 with a BOM; tolerate UTF-8 too."""
    if raw[:2] in (b"\xff\xfe", b"\xfe\xff"):
        text = raw.decode("utf-16")
    else:
        text = raw.decode("utf-8-sig")
    return list(csv.DictReader(io.StringIO(text)))


def col(row, *names):
    """The first column whose header contains one of [names] (case and
    spacing ignored) — Play renames columns now and then."""
    keys = {k.strip().lower(): k for k in row.keys() if k}
    for n in names:
        n = n.lower()
        if n in keys:
            return row[keys[n]]
    for n in names:
        n = n.lower()
        for k, orig in keys.items():
            if n in k:
                return row[orig]
    return None


def num(v):
    try:
        f = float(str(v).replace(",", "").strip())
    except (TypeError, ValueError):
        return None
    return int(f) if f.is_integer() else round(f, 2)


def bucket_name(value):
    """'gs://pubsite_prod_rev_123/stats/installs' → 'pubsite_prod_rev_123'."""
    v = (value or "").strip()
    if v.startswith("gs://"):
        v = v[5:]
    return v.split("/")[0]


def months_back(today, n):
    """['202611', '202610', '202609'] for n=3."""
    out, y, m = [], today.year, today.month
    for _ in range(n):
        out.append(f"{y}{m:02d}")
        m -= 1
        if m == 0:
            y, m = y - 1, 12
    return out


def play_installs(rows, since):
    """Daily installs / uninstalls / upgrades + the latest totals from the
    'overview' installs CSV rows (several months together)."""
    days = {}
    for r in rows:
        d = (col(r, "date") or "").strip()
        if len(d) != 10:
            continue
        days[d] = r
    daily = []
    for d in sorted(days):
        r = days[d]
        daily.append({
            "d": d,
            "i": num(col(r, "daily device installs")) or 0,
            "u": num(col(r, "daily device uninstalls", "daily device uninstallations")) or 0,
            "up": num(col(r, "daily device upgrades")) or 0,
        })
    if not daily:
        return None
    last = days[daily[-1]["d"]]
    recent = [x for x in daily if x["d"] >= since]
    return {
        "through": daily[-1]["d"],
        "total": num(col(last, "total user installs")),
        "now": num(col(last, "current device installs", "installs on active devices", "active device installs")),
        "active": num(col(last, "installs on active devices", "active device installs")),
        "i28": sum(x["i"] for x in recent),
        "u28": sum(x["u"] for x in recent),
        "daily": daily[-DAYS:],
    }


def play_versions(rows):
    """Phones per app version (version code) on the newest day in the file."""
    if not rows:
        return []
    newest = max((col(r, "date") or "") for r in rows)
    out = []
    for r in rows:
        if (col(r, "date") or "") != newest:
            continue
        code = (col(r, "app version code", "version code") or "").strip()
        n = num(col(r, "installs on active devices", "active device installs", "current device installs"))
        if code and n:
            out.append({"k": code, "n": n})
    return sorted(out, key=lambda x: -x["n"])[:8]


def play_last(rows, *names):
    """The newest value of a column (rating) and the newest date."""
    best = None
    for r in rows:
        d = (col(r, "date") or "").strip()
        v = num(col(r, *names))
        if v is None or not d:
            continue
        if best is None or d > best[0]:
            best = (d, v)
    return best


def play_sum(rows, since, *names):
    return sum((num(col(r, *names)) or 0) for r in rows if (col(r, "date") or "") >= since)


def ga_rows(resp, dims, mets):
    """Analytics Data API rows → [{dim names…, metric names…}]."""
    out = []
    for row in resp.get("rows", []) or []:
        item = {}
        for name, v in zip(dims, row.get("dimensionValues", [])):
            item[name] = v.get("value", "")
        for name, v in zip(mets, row.get("metricValues", [])):
            item[name] = num(v.get("value")) or 0
        out.append(item)
    return out


def comeback_rates(by_day):
    """{0: 40, 1: 12, …, 7: 6} → {"n": 40, "d1": 30, "d7": 15} (per cent of
    the people who started, rounded); {} when nobody started."""
    start = by_day.get(0) or 0
    if not start:
        return {}
    pct = lambda k: round(100 * (by_day.get(k) or 0) / start)  # noqa: E731
    return {"n": start, "d1": pct(1), "d3": pct(3), "d7": pct(7)}


def top(items, key, metric, n):
    """[{k: name, n: count}], biggest first — dropping Analytics' '(not set)'
    and blanks."""
    out = []
    for it in items:
        k = str(it.get(key, "")).strip()
        if not k or k in ("(not set)", "(other)"):
            continue
        out.append({"k": k[:60], "n": it.get(metric, 0)})
    out.sort(key=lambda x: -x["n"])
    return out[:n]


# ── Google APIs ─────────────────────────────────────────────────────────

def session():
    from google.oauth2 import service_account
    from google.auth.transport.requests import AuthorizedSession

    info = json.loads(os.environ["FIREBASE_SERVICE_ACCOUNT"])
    creds = service_account.Credentials.from_service_account_info(info, scopes=SCOPES)
    return AuthorizedSession(creds), info.get("project_id", ""), info.get("client_email", "")


def explain(resp):
    """An API error → (code, hint) the owner can act on."""
    try:
        err = resp.json().get("error", {})
    except ValueError:
        err = {}
    text = json.dumps(err)
    if "SERVICE_DISABLED" in text or "has not been used in project" in text or "it is disabled" in text:
        return "api_off", "turn on the Google Analytics Data API / Admin API in Google Cloud"
    if resp.status_code in (401, 403):
        return "denied", "the service account has no access yet"
    if resp.status_code == 404:
        return "missing", ""
    return "error", f"HTTP {resp.status_code}"


def api_message(resp):
    """Google's own error text (what the request got wrong — no data in it)."""
    try:
        return str(resp.json().get("error", {}).get("message", ""))[:200]
    except ValueError:
        return ""


def ga_property(s):
    forced = os.environ.get("GA_PROPERTY", "").strip()
    if forced:
        return forced if forced.startswith("properties/") else f"properties/{forced}"
    r = s.get("https://analyticsadmin.googleapis.com/v1beta/accountSummaries", params={"pageSize": 50})
    if r.status_code != 200:
        raise Problem(*explain(r))
    props = [
        (p.get("property"), (p.get("displayName") or "").lower())
        for a in r.json().get("accountSummaries", []) or []
        for p in a.get("propertySummaries", []) or []
    ]
    if not props:
        raise Problem("no_property", "add the service account to the Khalihan Analytics property")
    for pid, name in props:
        if "khalihan" in name:
            return pid
    return props[0][0]


def ga_dimensions(s, prop):
    """Adds the missing custom fields once. Returns (ready set, note)."""
    url = f"https://analyticsadmin.googleapis.com/v1beta/{prop}/customDimensions"
    r = s.get(url, params={"pageSize": 200})
    if r.status_code != 200:
        return set(), explain(r)[0]
    have = {(d.get("parameterName"), d.get("scope")) for d in r.json().get("customDimensions", []) or []}
    ready, note = set(), ""
    for param, (scope, name, desc) in CUSTOM_DIMENSIONS.items():
        if (param, scope) in have:
            ready.add(param)
            continue
        c = s.post(url, json={"parameterName": param, "displayName": name, "description": desc, "scope": scope})
        if c.status_code == 200:
            ready.add(param)
            note = "added"
        else:
            note = "need_editor" if c.status_code == 403 else explain(c)[0]
    return ready, note


# Google Ads optimises the App campaign for these (owner, 10 Nov 2026: pay
# for people who open the app and look at prices, not for bare installs).
KEY_EVENTS = ("first_open", "crop_opened")


def ga_key_events(s, prop):
    """Makes sure KEY_EVENTS are 'key events' in Analytics (what Google Ads
    imports as conversions). Returns (have, note)."""
    url = f"https://analyticsadmin.googleapis.com/v1beta/{prop}/keyEvents"
    r = s.get(url, params={"pageSize": 200})
    if r.status_code != 200:
        return [], explain(r)[0]
    have = {k.get("eventName") for k in r.json().get("keyEvents", []) or []}
    note = ""
    for name in KEY_EVENTS:
        if name in have:
            continue
        c = s.post(url, json={"eventName": name, "countingMethod": "ONCE_PER_EVENT"})
        if c.status_code == 200:
            have.add(name)
            note = "added"
        else:
            note = "need_editor" if c.status_code == 403 else explain(c)[0]
    return sorted(n for n in have if n in KEY_EVENTS), note


def ga_filter(filt):
    """(field, 'value') → exact match; (field, ['a', 'b']) → one of them."""
    field, value = filt
    if isinstance(value, (list, tuple)):
        return {"filter": {"fieldName": field, "inListFilter": {"values": list(value)}}}
    return {"filter": {"fieldName": field, "stringFilter": {"value": value}}}


def ga_realtime(s, prop, dims, mets, limit=50, filt=None):
    """The last 30 minutes (Analytics' realtime report)."""
    body = {"dimensions": [{"name": d} for d in dims], "metrics": [{"name": m} for m in mets], "limit": limit}
    if filt:
        body["dimensionFilter"] = ga_filter(filt)
    r = s.post(f"https://analyticsdata.googleapis.com/v1beta/{prop}:runRealtimeReport", json=body)
    if r.status_code != 200:
        raise Problem(*explain(r))
    return ga_rows(r.json(), dims, mets)


def ga_report(s, prop, dims, mets, start="28daysAgo", end="yesterday", limit=50, filt=None, order=None):
    body = {
        "dateRanges": [{"startDate": start, "endDate": end}],
        "dimensions": [{"name": d} for d in dims],
        "metrics": [{"name": m} for m in mets],
        "limit": limit,
    }
    if filt:
        body["dimensionFilter"] = ga_filter(filt)
    if order:
        body["orderBys"] = [{"metric": {"metricName": order}, "desc": True}]
    r = s.post(f"https://analyticsdata.googleapis.com/v1beta/{prop}:runReport", json=body)
    if r.status_code != 200:
        raise Problem(*explain(r))
    return ga_rows(r.json(), dims, mets)


def analytics(s):
    prop = ga_property(s)
    ready, dim_note = ga_dimensions(s, prop)
    keys, key_note = ga_key_events(s, prop)

    def active(start, end):
        rows = ga_report(s, prop, [], ["activeUsers", "newUsers"], start=start, end=end)
        return rows[0] if rows else {"activeUsers": 0, "newUsers": 0}

    a1, a7, a28 = active("yesterday", "yesterday"), active("7daysAgo", "yesterday"), active("28daysAgo", "yesterday")
    today = active("today", "today")

    # Farmers are in India: the owner, testers (Kuwait) and Google's own
    # test phones (pre-launch reports, USA / Europe) are counted apart.
    def india(start, end):
        rows = ga_report(s, prop, [], ["activeUsers", "newUsers"], start=start, end=end, filt=("country", "India"))
        return rows[0] if rows else {"activeUsers": 0, "newUsers": 0}

    i1, i7, i28 = india("yesterday", "yesterday"), india("7daysAgo", "yesterday"), india("28daysAgo", "yesterday")
    # The launch target (owner, 17 Nov 2026): 1,000 new farmers in India,
    # counted from 7 Nov, when the ads began.
    since_ads = india(LAUNCH_FROM, "today")
    daily = ga_report(s, prop, ["date"], ["activeUsers", "newUsers"], start=f"{DAYS}daysAgo", end="today", limit=DAYS + 2)
    daily = sorted(
        ({"d": f"{x['date'][:4]}-{x['date'][4:6]}-{x['date'][6:]}", "a": x["activeUsers"], "n": x["newUsers"]} for x in daily),
        key=lambda x: x["d"],
    )
    events = ga_report(s, prop, ["eventName"], ["eventCount", "totalUsers"], limit=150, order="eventCount")
    screens = ga_report(s, prop, ["unifiedScreenName"], ["screenPageViews", "activeUsers"], limit=40, order="screenPageViews")
    versions = ga_report(s, prop, ["appVersion"], ["activeUsers"], limit=10, order="activeUsers")
    regions = ga_report(s, prop, ["country", "region"], ["activeUsers"], limit=40, order="activeUsers")
    countries = ga_report(s, prop, ["country"], ["activeUsers"], limit=20, order="activeUsers")

    # Where "prices didn't download" happened — built-in fields, so the past
    # 28 days count too (owner, 10 Nov: 17 failures, why?).
    def failed_by(dim, n=10, start="28daysAgo"):
        rows = ga_report(s, prop, [dim], ["eventCount", "totalUsers"], start=start, limit=n + 5,
                         filt=("eventName", "prices_failed"), order="eventCount")
        out = [{"k": r[dim][:40], "n": r["eventCount"], "u": r["totalUsers"]} for r in rows if r[dim] not in BLANK]
        return out[:n]

    def guide_steps():
        """Each guide button pressed: step × result (v1.0.7)."""
        if not {"step", "result"} <= ready:
            return []
        try:
            rows = ga_report(s, prop, ["customEvent:step", "customEvent:result"], ["eventCount"], limit=40,
                             filt=("eventName", "guide_step"), order="eventCount")
        except Problem:
            return []
        return [{"s": r["customEvent:step"][:20], "r": r["customEvent:result"][:20], "n": r["eventCount"]}
                for r in rows if r["customEvent:step"] not in BLANK and r["customEvent:result"] not in BLANK]

    def custom(dim, metric, filt=None, n=15):
        try:
            return top(ga_report(s, prop, [dim], [metric], limit=n + 5, filt=filt, order=metric), dim, metric, n)
        except Problem:
            return []  # a field added today has no data yet

    # ── Admin 1.49 (owner, 8 Dec 2026: "Analytics hi khol raha hoon … users
    # kya kar rahe hain, notifications … kuch samajh nahi aa raha"): right
    # now, today by the hour, where new people came from, notifications,
    # who comes back. Each piece on its own: one failing leaves it empty.
    gaps = []  # pieces that failed (names only — printed in the log)

    def piece(name, fn, empty):
        try:
            return fn()
        except Problem as p:
            gaps.append(f"{name}:{p.code}" + (f" ({p.hint[:140]})" if p.code == "error" and p.hint else ""))
            return empty

    def live():
        total = ga_realtime(s, prop, [], ["activeUsers"])
        by_min = ga_realtime(s, prop, ["minutesAgo"], ["activeUsers"], limit=40)
        india = ga_realtime(s, prop, [], ["activeUsers"], filt=("country", "India"))
        screens = ga_realtime(s, prop, ["unifiedScreenName"], ["activeUsers"], limit=10)
        events = ga_realtime(s, prop, ["eventName"], ["eventCount"], limit=30)
        mins = {int(x["minutesAgo"]): x["activeUsers"] for x in by_min if str(x.get("minutesAgo", "")).isdigit()}
        return {
            "n": total[0]["activeUsers"] if total else 0,
            "in": india[0]["activeUsers"] if india else 0,
            "mins": [mins.get(m, 0) for m in range(29, -1, -1)],  # oldest first
            "screens": top(screens, "unifiedScreenName", "activeUsers", 6),
            "events": top(events, "eventName", "eventCount", 20),
        }

    def hours():
        rows = ga_report(s, prop, ["hour"], ["activeUsers", "newUsers"], start="today", end="today", limit=30)
        by = {int(x["hour"]): x for x in rows if str(x.get("hour", "")).isdigit()}
        return [{"h": h, "a": by.get(h, {}).get("activeUsers", 0), "n": by.get(h, {}).get("newUsers", 0)} for h in range(24)]

    def sources(start, end="today"):
        rows = ga_report(s, prop, ["firstUserSource", "firstUserMedium", "firstUserCampaignName"], ["newUsers"],
                         start=start, end=end, limit=40, order="newUsers")
        return [{"s": r["firstUserSource"][:40], "m": r["firstUserMedium"][:30], "c": r["firstUserCampaignName"][:40],
                 "n": r["newUsers"]} for r in rows if r["newUsers"]][:25]

    NOTIF_EVENTS = ["alert_sent", "alert_opened", "smart_alert_sent", "smart_alert_opened",
                    "notification_receive", "notification_open", "notification_dismiss", "day_voice"]

    def notifs(start):
        rows = ga_report(s, prop, ["eventName"], ["eventCount", "totalUsers"], start=start, end="today", limit=20,
                         filt=("eventName", NOTIF_EVENTS))
        out = {r["eventName"]: {"c": r["eventCount"], "u": r["totalUsers"]} for r in rows}
        if "kind" in ready:
            for ev in ("alert_sent", "alert_opened", "smart_alert_sent"):
                kinds = custom("customEvent:kind", "eventCount", ("eventName", ev), n=6)
                if ev in out and kinds:
                    out[ev]["k"] = kinds
        if "from" in ready:
            voice = custom("customEvent:from", "eventCount", ("eventName", "day_voice"), n=4)
            if "day_voice" in out and voice:
                out["day_voice"]["k"] = voice
        return out

    def comeback():
        """Of the people who first opened the app 8–14 days ago, how many came
        back the next day and a week later (Analytics' cohort report)."""
        body = {
            "dimensions": [{"name": "cohort"}, {"name": "cohortNthDay"}],
            "metrics": [{"name": "cohortActiveUsers"}],
            "cohortSpec": {
                # Absolute dates: the cohort report doesn't take "14daysAgo".
                "cohorts": [{"name": "wk", "dimension": "firstSessionDate",
                             "dateRange": {"startDate": (dt.date.today() - dt.timedelta(days=14)).isoformat(),
                                           "endDate": (dt.date.today() - dt.timedelta(days=8)).isoformat()}}],
                "cohortsRange": {"granularity": "DAILY", "startOffset": 0, "endOffset": 7},
            },
        }
        r = s.post(f"https://analyticsdata.googleapis.com/v1beta/{prop}:runReport", json=body)
        if r.status_code != 200:
            code, hint = explain(r)
            raise Problem(code, api_message(r) or hint)
        rows = ga_rows(r.json(), ["cohort", "cohortNthDay"], ["cohortActiveUsers"])
        by = {int(x["cohortNthDay"]): x["cohortActiveUsers"] for x in rows if str(x.get("cohortNthDay", "")).isdigit()}
        return comeback_rates(by)

    def removed(start, end):
        rows = ga_report(s, prop, [], ["eventCount"], start=start, end=end, filt=("eventName", "app_remove"))
        return rows[0]["eventCount"] if rows else 0

    today_in = india("today", "today")
    out_more = {
        "live": piece("live", live, {}),
        "hours": piece("hours", hours, []),
        "today_new": today["newUsers"],
        "today_in": today_in["activeUsers"], "today_inn": today_in["newUsers"], "inn1": i1["newUsers"],
        "src7": piece("src7", lambda: sources("7daysAgo"), []),
        "src28": piece("src28", lambda: sources("28daysAgo"), []),
        "src_today": piece("src_today", lambda: sources("today"), []),
        "notif7": piece("notif7", lambda: notifs("7daysAgo"), {}),
        "notif28": piece("notif28", lambda: notifs("28daysAgo"), {}),
        "back": piece("back", comeback, {}),
        "rm1": piece("rm1", lambda: removed("yesterday", "yesterday"), None),
        "rm7": piece("rm7", lambda: removed("7daysAgo", "yesterday"), None),
        "rm_today": piece("rm_today", lambda: removed("today", "today"), None),
        "rm28": piece("rm28", lambda: removed("28daysAgo", "yesterday"), None),
    }

    out = {
        "ok": True, "msg": "", "prop": prop.split("/")[-1],
        "through": (dt.date.today() - dt.timedelta(days=1)).isoformat(),
        "a1": a1["activeUsers"], "a7": a7["activeUsers"], "a28": a28["activeUsers"],
        "n1": a1["newUsers"], "n7": a7["newUsers"], "n28": a28["newUsers"],
        "today": today["activeUsers"],
        "in1": i1["activeUsers"], "in7": i7["activeUsers"], "in28": i28["activeUsers"], "inn28": i28["newUsers"],
        "inn7": i7["newUsers"], "inn_launch": since_ads["newUsers"], "launch_from": LAUNCH_FROM,
        "daily": daily[-DAYS:],
        "events": [{"k": e["eventName"], "c": e["eventCount"], "u": e["totalUsers"]}
                   for e in events if e["eventName"] not in BLANK and e["eventCount"]],
        "screens": [{"k": x["unifiedScreenName"][:60], "v": x["screenPageViews"], "u": x["activeUsers"]}
                    for x in screens if x["unifiedScreenName"] not in ("", "(not set)")],
        "versions": top(versions, "appVersion", "activeUsers", 8),
        "regions": [{"k": r["region"][:60], "c": r["country"][:40], "n": r["activeUsers"]}
                    for r in regions if r["region"] not in BLANK and r["country"] == "India"][:15],
        "countries": top(countries, "country", "activeUsers", 10),
        "crops": custom("customEvent:crop", "eventCount", ("eventName", "crop_opened")) if "crop" in ready else [],
        "states": custom("customUser:state", "activeUsers") if "state" in ready else [],
        "districts": custom("customUser:district", "activeUsers") if "district" in ready else [],
        "langs": custom("customUser:language", "activeUsers", n=10) if "language" in ready else [],
        "fail_country": failed_by("country"),
        "fail_version": failed_by("appVersion"),
        "fail_days": sorted(failed_by("date", n=30), key=lambda x: x["k"]),
        "guide_steps": guide_steps(),
        # v1.0.7: whose weather the farmer saw (farm, gps, village, district).
        "weather_src": custom("customEvent:from", "eventCount", ("eventName", "weather_from"), n=4) if "from" in ready else [],
        # v1.0.7 "Khalihan में नया": opened by itself or from Profile, and how
        # it ended (start = saw it all, skip, back).
        "wn_from": custom("customEvent:from", "eventCount", ("eventName", "whats_new"), n=3) if "from" in ready else [],
        "wn_end": custom("customEvent:result", "eventCount", ("eventName", "whats_new_end"), n=4) if "result" in ready else [],
        "perm_loc": custom("customUser:loc", "activeUsers", n=6) if "loc" in ready else [],
        "perm_notif": custom("customUser:notif", "activeUsers", n=4) if "notif" in ready else [],
        "fail_why": custom("customEvent:code", "eventCount", ("eventName", "prices_failed"), n=8) if "code" in ready else [],
        # Khalihan AI forms (Admin → 🧠 AI Forms, 22 Nov 2026; owner: "jo bhi
        # kisan form bharega us par hamari nazar rahegi — data par nahi"):
        # which sites were filled, where the sites refused a box (box kind
        # and reason only, never what was in it), why sites did not open.
        "gov_fill_site": custom("customEvent:site", "eventCount", ("eventName", "ai_gov_fill"), n=10) if "site" in ready else [],
        "gov_open_site": custom("customEvent:site", "eventCount", ("eventName", "ai_gov_open"), n=10) if "site" in ready else [],
        "gov_stuck": custom("customEvent:stuck", "eventCount", ("eventName", "ai_gov_filled"), n=12) if "stuck" in ready else [],
        "gov_fail_why": custom("customEvent:why", "eventCount", ("eventName", "ai_gov_fail"), n=8) if "why" in ready else [],
        "fail_state": custom("customUser:state", "eventCount", ("eventName", "prices_failed"), n=8) if "state" in ready else [],
        # 6 Dec 2026: why a login failed (Firebase's code), why App Check
        # refused, and (app 1.0.10) why the guide's "use my location" failed.
        "login_err": custom("customEvent:code", "eventCount", ("eventName", "login_error"), n=8) if "code" in ready else [],
        "appcheck_why": custom("customEvent:why", "eventCount", ("eventName", "appcheck_fail"), n=8) if "why" in ready else [],
        "guide_why": custom("customEvent:why", "eventCount", ("eventName", "guide_step"), n=10) if "why" in ready else [],
        "dims": sorted(ready), "dims_note": dim_note,
        "key_events": keys, "key_note": key_note,
    }
    out.update(out_more)
    out["gaps"] = gaps
    return out


DENIED_HINT = "Play Console → Users and permissions → the service account → Account permissions → " \
              "'View app information and download bulk reports' (it can take up to a day to start working)"


def gcs_list(s, bucket, prefix):
    """The report files' names, or None when Google won't list them."""
    r = s.get(f"https://storage.googleapis.com/storage/v1/b/{bucket}/o",
              params={"prefix": prefix, "fields": "items(name),nextPageToken", "maxResults": 1000})
    if r.status_code != 200:
        return None
    return {it.get("name", "") for it in r.json().get("items", []) or []}


def gcs_get(s, bucket, name):
    """A report's rows; None when it isn't there. Google answers 403, not
    404, for a file that doesn't exist yet when it won't list the bucket —
    so a 403 here is only 'not readable', and play() decides."""
    r = s.get(f"https://storage.googleapis.com/storage/v1/b/{bucket}/o/{quote(name, safe='')}", params={"alt": "media"})
    if r.status_code == 404:
        return None
    if r.status_code in (401, 403):
        return False
    if r.status_code != 200:
        raise Problem(explain(r)[0], f"HTTP {r.status_code}")
    return decode_csv(r.content)


def play(s):
    bucket = bucket_name(os.environ.get("PLAY_BUCKET", ""))
    if not bucket:
        raise Problem("no_bucket", "set the repository variable PLAY_BUCKET")
    months = months_back(dt.date.today(), 3)
    since = (dt.date.today() - dt.timedelta(days=28)).isoformat()

    # Which files exist (None: Google won't list — then just try each).
    names = gcs_list(s, bucket, f"stats/installs/installs_{PACKAGE}_")
    refused = []

    def read(folder, kind, dim, all_months=True):
        rows = []
        for m in (months if all_months else months[:2]):
            name = f"stats/{folder}/{kind}_{PACKAGE}_{m}_{dim}.csv"
            if names is not None and folder == "installs" and name not in names:
                continue
            got = gcs_get(s, bucket, name)
            if got is False:
                refused.append(m)
                continue
            if got:
                rows.extend(got)
            if not all_months and got:
                break  # the newest month that has a file is enough
        return rows

    installs = play_installs(read("installs", "installs", "overview"), since)
    if not installs:
        if names is None and refused:
            raise Problem("denied", DENIED_HINT)
        listed = "none listed" if names is not None and not names else f"{len(names)} listed" if names is not None else "not listed"
        raise Problem("no_files", f"Play has not posted a report yet — they come 3–7 days late ({listed})")
    ratings = read("ratings", "ratings", "overview")
    crashes = read("crashes", "crashes", "overview")
    rating = play_last(ratings, "total average rating")
    out = dict(installs)
    out.update({
        "ok": True, "msg": "",
        "versions": play_versions(read("installs", "installs", "app_version", all_months=False)),
        "rating": rating[1] if rating else None,
        "crash28": play_sum(crashes, since, "daily crashes"),
        "anr28": play_sum(crashes, since, "daily anrs"),
    })
    return out


REVIEWS_HINT = "Play Console → Users and permissions → the service account → app permission " \
               "'Reply to reviews' (Play's API shows reviews only to accounts that may answer them)"


def review_rows(items):
    """Play's reviews → [{st, t, at, lang, ver, rep}] newest first: stars,
    the farmer's words, when, language, app version, answered or not —
    never the reviewer's name (counts and words only, like the rest)."""
    out = []
    for it in items or []:
        comments = it.get("comments") or []
        user = next((c.get("userComment") for c in comments if c.get("userComment")), None)
        if not user:
            continue
        secs = int(((user.get("lastModified") or {}).get("seconds")) or 0)
        out.append({
            "st": int(user.get("starRating") or 0),
            "t": str(user.get("text") or "").strip()[:500],
            "at": dt.datetime.fromtimestamp(secs, dt.timezone.utc).isoformat() if secs else "",
            "lang": str(user.get("reviewerLanguage") or "")[:10],
            "ver": str(user.get("appVersionName") or "")[:20],
            "rep": any(c.get("developerComment") for c in comments),
        })
    out.sort(key=lambda x: x["at"], reverse=True)
    return out[:30]


def reviews(s):
    """Google Play reviews from the last 7 days (all Play's API gives)."""
    r = s.get(f"https://androidpublisher.googleapis.com/androidpublisher/v3/applications/{PACKAGE}/reviews",
              params={"maxResults": 100})
    if r.status_code in (401, 403):
        raise Problem("denied", REVIEWS_HINT)
    if r.status_code != 200:
        raise Problem(*explain(r))
    rows = review_rows(r.json().get("reviews"))
    return {"ok": True, "msg": "", "list": rows, "n": len(rows), "open": sum(1 for x in rows if not x["rep"])}


def main():
    import firebase_admin
    from firebase_admin import credentials, firestore

    s, project, email = session()
    firebase_admin.initialize_app(credentials.Certificate(json.loads(os.environ["FIREBASE_SERVICE_ACCOUNT"])))
    db = firestore.client()
    ref = db.collection("owner_stats").document("latest")
    old = ref.get().to_dict() or {}
    now = dt.datetime.now(dt.timezone.utc)
    # Shown on the owner-only setup card (never printed here): which email to
    # give access to, and the project for the "turn on the API" links.
    doc = {"at": now, "sa": email, "project": project}
    bad = 0
    for name, fn in (("ga", analytics), ("play", play), ("reviews", reviews)):
        try:
            doc[name] = fn(s)
            extra = ""
            if name == "ga":  # which named fields exist — no numbers
                ready = len(doc[name].get("dims") or [])
                note = doc[name].get("dims_note") or ""
                extra = f" (fields {ready}/{len(CUSTOM_DIMENSIONS)}{', ' + note if note else ''}"
                extra += f"; key events: {', '.join(doc[name].get('key_events') or []) or 'none'}"
                extra += f"{' ' + doc[name]['key_note'] if doc[name].get('key_note') else ''}"
                gaps = doc[name].get("gaps") or []
                extra += f"; empty: {', '.join(gaps)})" if gaps else "; all pieces)"
            print(f"{name}: OK{extra}")
        except Problem as p:
            bad += 1
            kept = {k: v for k, v in (old.get(name) or {}).items() if k not in ("ok", "msg", "hint", "tried")}
            doc[name] = {**kept, "ok": False, "msg": p.code, "hint": p.hint[:200], "tried": now}
            print(f"{name}: NOT YET — {p.code}{' — ' + p.hint if p.hint else ''}")
        except Exception as e:  # noqa: BLE001 — one part failing must not stop the other
            bad += 1
            kept = {k: v for k, v in (old.get(name) or {}).items() if k not in ("ok", "msg", "hint", "tried")}
            doc[name] = {**kept, "ok": False, "msg": "error", "hint": type(e).__name__, "tried": now}
            print(f"{name}: ERROR — {type(e).__name__}")
    ref.set(doc)
    print(f"saved owner_stats/latest ({'all parts OK' if not bad else str(bad) + ' part(s) waiting — see Admin → 📊'})")
    # Waiting for the owner's setup is not a failure of the job.
    return 0


if __name__ == "__main__":
    sys.exit(main())
