"""IMD weather warnings for farmers (owner, 19 Nov 2026: hail "ekdam perfect
chahiye", a main feature — "nahi to log bolenge useless hai, delete karo").

Why IMD and not the forecast models: on 30 Mar 2026, when hail hit Sakri,
Dhule and Satana, none of eight forecast models (Open-Meteo, ICON, ECMWF, GFS,
UKMO, JMA, GEM) put hail over Maharashtra, and across 35 districts × 60 days
of February–March they never did (app repo, tool/wx_replay). IMD's own press
release of 29 Mar 2026 said: "Isolated hailstorm activity likely over Madhya
Maharashtra and Marathawada on 30th & 31st March." Hail warnings come from
the people who issue them.

Two public IMD layers (GeoServer at reactjs.imd.gov.in — the maps behind
mausam.imd.gov.in), read every 10 minutes, without map shapes (~16 KB and
~380 KB):

  district_warnings_india   5-day district warnings from the Mumbai and Nagpur
                            centres, about twice a day. Day_1 is the issue
                            date. Codes per day, e.g. "4,5": 2 heavy rain,
                            4 thunderstorm & lightning, 5 hailstorm, 8 strong
                            surface winds, 9 heat wave, 12 cold wave, 14 ground
                            frost, 16 very heavy rain, 17 extremely heavy rain.
                            DayN_Color: 1 red, 2 orange, 3 yellow, 4 green.
  NowcastWarningDistrict    the next ~3 hours (toi → vupto, IST). Categories:
                            cat17 thunderstorms with hail, cat14 / cat15
                            severe / very severe thunderstorm (gusts 62–87 /
                            > 87 km/h), cat12 heavy rain > 15 mm/hr, cat4 /
                            cat9 light / moderate thunderstorm, cat11 / cat19
                            moderate / high lightning. Color: 1 green, 2
                            yellow, 3 orange, 4 red (the other way round).

The code names are IMD's own (mausam.imd.gov.in/responsive/
districtWiseWarningGIS.php and districtWiseNowcastGIS.php).

What reaches phones: one data push to topic wx_<state> with the warnings that
are new since the last pass, per district. The phone shows only its own
district's, with "स्रोत: IMD". Each (district, kind, day, source) goes once.
No farmer data is read or kept here.

Every open state since 21 Dec 2026 (owner: "jis tarah Maharashtra me chal
rahi thi waise sab state me"): the two layers are read whole (India, ~400 KB
each) and imd_places.py — made by tools/make_imd_places.py — says which IMD
district is which of the app's, state by state. The app (1.0.9 on) already
listens to its own state's topic and finds its district by name, so a
district goes out under every spelling a phone may hold ("Bathinda" and the
price rows' "Bhatinda"); no app update. A state's push is cut into messages
of under 3 KB, a district never split. Ten kinds: the first six, and since
22 Dec 2026 heavy snow, dust storm, cold wave and dense fog (shown from app
1.0.13; an older app leaves them out). Cold day, dust raising winds, hot
day and warm night have no kind and are not sent.
"""
import json
import urllib.parse
import urllib.request
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo

from imd_places import STATES

IST = ZoneInfo("Asia/Kolkata")
WFS = "https://reactjs.imd.gov.in/geoserver/imd/wfs"
STATE = "maharashtra"  # the first state: the test push, and plan()'s default
TOPIC = f"wx_{STATE}"
TEST_TOPIC = "wx_test"
MAX_W = 3000  # bytes of "w" in one push (FCM allows 4096 for all the data)

# IMD's state name (nowcast layer) → ours; IMD's district name → the states
# that list it (the 5-day layer names no state: the state's box decides).
_NC_STATE = {s["nc"]: slug for slug, s in STATES.items()}
_FD_STATES = {}
for _slug, _s in STATES.items():
    for _name in _s["d"]:
        _FD_STATES.setdefault(_name, []).append(_slug)
# Per state: a district's own name → every name it is sent under.
_KEYS = {slug: {keys[0]: keys for keys in s["d"].values()} for slug, s in STATES.items()}

# Most serious first — the same kinds and order as the app (WeatherWarning).
# The app's kinds. The last four since 22 Dec 2026 (owner: the north's winter
# warnings); a phone before app 1.0.13 leaves them out by itself.
KINDS = ["hail", "storm", "rain", "wind", "heat", "frost", "snow", "dust", "cold", "fog"]


def _get(params):
    url = WFS + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={"User-Agent": "Khalihan/1.0 (farm weather warnings)"})
    with urllib.request.urlopen(req, timeout=40) as r:
        return json.load(r)


def fetch():
    """(nowcast features, 5-day features) for India — properties and bbox only."""
    base = {"service": "WFS", "version": "1.0.0", "request": "GetFeature", "outputFormat": "application/json"}
    nowcast = _get({**base, "typeName": "imd:NowcastWarningDistrict",
                    "propertyName": "District,State,Date,toi,vupto,Color,update_time,"
                                    + ",".join(f"cat{i}" for i in range(1, 20))})
    fiveday = _get({**base, "typeName": "imd:district_warnings_india",
                    "propertyName": "ID,District,Date,UTC,Day_1,Day_2,Day_3,Day1_Color,Day2_Color,Day3_Color,updated_at"})
    return nowcast.get("features") or [], fiveday.get("features") or []


def _inside(feature, box):
    b = feature.get("bbox")
    if not b or len(b) < 4:
        return None  # no box: the name list decides
    lat = (b[1] + b[3]) / 2
    lon = (b[0] + b[2]) / 2
    return box[0] <= lat <= box[1] and box[2] <= lon <= box[3]


def _fiveday_place(feature):
    """(state, the district's names) of a 5-day row, or (None, None): a
    district of no open state. The same name in two states (Aurangabad:
    Maharashtra's and Bihar's) goes to the one whose box holds the shape."""
    name = str((feature.get("properties") or {}).get("District") or "").strip().upper()
    states = _FD_STATES.get(name) or []
    for slug in states:
        if _inside(feature, STATES[slug]["box"]):
            return slug, STATES[slug]["d"][name]
    if len(states) == 1 and _inside(feature, STATES[states[0]]["box"]) is None:
        return states[0], STATES[states[0]]["d"][name]
    return None, None


def _nowcast_place(p):
    slug = _NC_STATE.get(str(p.get("State") or "").strip().upper())
    if slug is None:
        return None, None
    keys = STATES[slug]["d"].get(str(p.get("District") or "").strip().upper())
    return (slug, keys) if keys else (None, None)


def _num(v):
    try:
        return int(v or 0)
    except (TypeError, ValueError):
        return 0


def _day(s):
    try:
        return date.fromisoformat(str(s)[:10])
    except ValueError:
        return None


def _hhmm(s):
    s = str(s or "").strip()
    return f"{s[:2]}:{s[2:4]}" if len(s) == 4 and s.isdigit() else ""


def fiveday_kinds(codes, color):
    """Kinds worth waking a farmer for, from one day's IMD codes and colour
    (1 red, 2 orange, 3 yellow, 4 green). Hail at any colour; thunderstorm,
    heavy rain and wind only orange or red — yellow thunderstorms are near
    daily in May, and a warning that comes every day is soon turned off."""
    c = {x.strip() for x in str(codes or "").split(",") if x.strip()}
    strong = color in (1, 2)
    out = []
    if "5" in c and color in (1, 2, 3):
        out.append("hail")
    if "4" in c and strong:
        out.append("storm")
    if "16" in c or "17" in c or ("2" in c and strong):
        out.append("rain")
    if "8" in c and strong:
        out.append("wind")
    if "9" in c:
        out.append("heat")
    if "14" in c:
        out.append("frost")
    # IMD's own list (districtWiseWarningGIS.php, read 22 Dec 2026): 3 heavy
    # snow, 6 dust storm, 12 cold wave, 15 fog. Fog only orange or red — in
    # December and January the north has yellow fog every morning. Not sent:
    # 13 cold day, 7 dust raising winds, 10 hot day, 11 warm night (no kind).
    warned = color in (1, 2, 3)
    if "3" in c and warned:
        out.append("snow")
    if "6" in c and warned:
        out.append("dust")
    if "12" in c and warned:
        out.append("cold")
    if "15" in c and strong:
        out.append("fog")
    return out


def nowcast_kinds(p):
    """Kinds from one district's nowcast row (Color 1 green … 4 red)."""
    color = _num(p.get("Color"))
    cat = {i: _num(p.get(f"cat{i}")) for i in range(1, 20) if i != 16}
    out = []
    if cat[17]:
        out.append("hail")
    thunder = cat[4] or cat[9] or cat[11] or cat[19]
    if cat[14] or cat[15] or (thunder and color >= 3):
        out.append("storm")
    if cat[12] and color >= 3:
        out.append("rain")
    # cat13 heavy snow (> 15 cm/hr), cat8 moderate snow; cat18 severe dust
    # storm (gusts over 61 km/h, visibility under 200 m), cat10 moderate.
    if cat[13] or (cat[8] and color >= 3):
        out.append("snow")
    if cat[18] or (cat[10] and color >= 3):
        out.append("dust")
    return out


def level5(color):
    return {1: "r", 2: "o", 3: "y"}.get(color, "")


def levelnc(color):
    return {4: "r", 3: "o", 2: "y"}.get(color, "")


def plan_all(nowcast, fiveday, now):
    """Every warning in force now, per state, most serious first per district:
    {state: [{d: the district's name, k: kind, l: r/o/y, day: ISO date,
    s: "nc" (next hours) or "5d", u: valid until "HH:MM" (nowcast)}]}."""
    now = now.astimezone(IST)
    today = now.date()
    items = {}

    for f in nowcast:
        p = f.get("properties") or {}
        state, keys = _nowcast_place(p)
        if not keys:
            continue
        if _day(p.get("Date")) != today:
            continue  # yesterday's nowcast is no warning
        until = _hhmm(p.get("vupto"))
        if until and until <= now.strftime("%H:%M") and _hhmm(p.get("toi")) < until:
            continue  # already over
        for k in nowcast_kinds(p):
            items.setdefault(state, []).append(
                {"d": keys[0], "k": k, "l": levelnc(_num(p.get("Color"))), "day": today.isoformat(), "s": "nc", "u": until})

    for f in fiveday:
        p = f.get("properties") or {}
        state, keys = _fiveday_place(f)
        if not keys:
            continue
        issued = _day(p.get("Date"))
        if not issued or (today - issued).days > 2:
            continue  # an old bulletin left on the map
        for n in (1, 2, 3):
            day = issued + timedelta(days=n - 1)
            if day < today or day > today + timedelta(days=1):
                continue  # only today and tomorrow
            color = _num(p.get(f"Day{n}_Color"))
            for k in fiveday_kinds(p.get(f"Day_{n}"), color):
                items.setdefault(state, []).append(
                    {"d": keys[0], "k": k, "l": level5(color), "day": day.isoformat(), "s": "5d", "u": ""})

    # One row per (district, kind, day, source), the stronger colour: Mumbai
    # City and Suburban are one district in the app, Delhi's eleven are one.
    out = {}
    for state, rows in items.items():
        seen = {}
        for it in rows:
            key = (it["d"], it["k"], it["day"], it["s"])
            old = seen.get(key)
            if old is None or _rank(it["l"]) < _rank(old["l"]):
                seen[key] = it
        out[state] = sorted(seen.values(), key=lambda it: (it["d"], KINDS.index(it["k"]), it["day"], it["s"]))
    return out


def plan(nowcast, fiveday, now, state=STATE):
    """One state's warnings in force now (see plan_all)."""
    return plan_all(nowcast, fiveday, now).get(state, [])


def _rank(level):
    return {"r": 0, "o": 1, "y": 2}.get(level, 3)


def sig(it):
    return f"{it['d']}|{it['k']}|{it['day']}|{it['s']}"


def _rows(items, state):
    """The push's rows, district by district: [name, kind, level, day,
    source, until] under every name the district goes by."""
    keys = _KEYS.get(state, {})
    groups = {}
    for it in items:
        for name in keys.get(it["d"]) or [it["d"]]:
            groups.setdefault(it["d"], []).append([name, it["k"], it["l"], it["day"], it["s"], it["u"]])
    return list(groups.values())


def _data(rows, state, test):
    data = {"type": "imd", "v": "1", "state": state, "w": json.dumps(rows, separators=(",", ":"))}
    if test:
        data["test"] = "1"
    return data


def payload(items, test=False, state=STATE):
    """FCM data (strings only) in one message: w = [[district, kind, level,
    day, source, until], …]. For what is known to fit (the test push)."""
    return _data([r for g in _rows(items, state) for r in g], state, test)


def payloads(items, state=STATE, test=False):
    """The same in as many messages as it takes, each "w" under MAX_W bytes
    and no district cut in two (a phone reads its district from one push)."""
    out, rows, size = [], [], 2
    for group in _rows(items, state):
        add = sum(len(json.dumps(r, separators=(",", ":"))) + 1 for r in group)
        if rows and size + add > MAX_W:
            out.append(_data(rows, state, test))
            rows, size = [], 2
        rows += group
        size += add
    if rows:
        out.append(_data(rows, state, test))
    return out


def fake(now):
    """For the test push: hail now, in every Maharashtra district."""
    today = now.astimezone(IST).date().isoformat()
    until = (now.astimezone(IST) + timedelta(hours=3)).strftime("%H:%M")
    return [{"d": d, "k": "hail", "l": "o", "day": today, "s": "nc", "u": until} for d in sorted(_KEYS[STATE])]


def memory_id(state):
    """Where a state's sent warnings are remembered (Firestore watcher/…):
    Maharashtra's where it has been since 19 Nov 2026."""
    return "imd_warnings" if state == STATE else f"imd_{state}"


def run(db, now, send=None, fetched=None):
    """The 10-minute pass. Sends each state what is new for it, remembers
    what it sent (one small document per state, read only while the state
    has a warning in force). Returns one line."""
    nowcast, fiveday = fetched if fetched is not None else fetch()
    plans = plan_all(nowcast, fiveday, now)
    col = db.collection("watcher")
    stamp = now.astimezone(IST).isoformat(timespec="minutes")
    keep = (now.astimezone(IST).date() - timedelta(days=3)).isoformat()
    pushed, failed, counts, first = [], [], {}, None
    for state in STATES:
        items = plans.get(state) or []
        if not items and state != STATE:
            continue
        ref = col.document(memory_id(state))
        snap = ref.get()
        mem = snap.to_dict() if snap.exists else {}
        sent = dict(mem.get("sent") or {})
        fresh = [it for it in items if sig(it) not in sent]
        went = True
        if fresh and send is not None:
            # A state's own try: one topic failing must not stop the others,
            # and what did not go is not remembered — the next pass sends it.
            try:
                for data in payloads(fresh, state):
                    send(f"wx_{state}", data)
                pushed.append(f"wx_{state} ({len(fresh)})")
            except Exception as e:  # noqa: BLE001
                went = False
                failed.append(f"{state}: {type(e).__name__}")
        if went:
            for it in fresh:
                sent[sig(it)] = stamp
        sent = {k: v for k, v in sent.items() if k.split("|")[2] >= keep}
        if items:
            counts[state] = [len(items), len(fresh)]
        doc = {"at": now, "sent": sent, "now": [sig(it) for it in items]}
        if state == STATE:
            first = (ref, doc)  # written last, with the line
        elif fresh:
            ref.set(doc)
    in_force = sum(n for n, _ in counts.values())
    new = sum(n for _, n in counts.values())
    line = (f"IMD: {len(nowcast)} nowcast + {len(fiveday)} district rows · {in_force} warnings in force "
            f"in {len(counts)} states · {new} new")
    if pushed:
        line += " → pushed to " + ", ".join(pushed)
    if failed:
        line += " · NOT SENT " + ", ".join(failed)
    ref, doc = first
    ref.set({**doc, "line": line, "states": counts})
    return line
