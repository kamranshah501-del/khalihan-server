"""
Khalihan — daily job.

Runs once a day on GitHub Actions and does two things for every state:

  1. Reads the day's mandi prices from the government API (data.gov.in)
     and saves them to Firestore, so every farmer's phone — including a
     brand new install — can show the price history from day one.

  2. Sends one small message to that state's topic. Android delivers it
     even when the app is closed. The phone then compares the prices with
     the targets kept on the phone and shows an alert if needed.
     Since 31 Dec 2026 the clock in Google Cloud sends these at their hour
     (functions/alerts/clock_core.py) — GitHub starts this job hours late.
     This job sends them only when that clock is not running, and then never
     at night.

The farmer's targets never reach this server. It only ever shouts to a
whole state: "today's prices are in".
"""

import builtins
import json
import os
import re
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from collections import defaultdict
from datetime import datetime, timedelta, timezone

import requests
import firebase_admin

import crops
import enam
import feed
import msamb
from firebase_admin import credentials, firestore, messaging

# The farmers' clock (functions/alerts/clock_core.py) says who sends which
# push: Google Cloud on time, or this job as the spare (31 Dec 2026).
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), "functions", "alerts"))
import clock_core  # noqa: E402

_print_lock = threading.Lock()


def print(*args, **kwargs):  # five states talk at once: one whole line at a time
    with _print_lock:
        builtins.print(*args, **kwargs, flush=True)


RESOURCE_ID = "9ef84268-d588-465a-a308-a864a43d0070"
BASE_URL = f"https://api.data.gov.in/resource/{RESOURCE_ID}"
PAGE_SIZE = 1000  # smaller pages answer faster
MAX_PAGES = 24
TIMEOUT = 60  # one slow answer shouldn't hold up the whole run
# Four runs a day: a state missed now comes back in a few hours, so one run
# doesn't need to be endlessly patient.
ATTEMPTS = 3
PARALLEL_STATES = 5  # gentle on the API, five times faster than one by one
# States being got ready to open (district histories and popular crops before
# farmers can pick them); config/app.prepare_states can add more.
PREPARE_STATES = [
    # Wave 1 (19 Dec 2026): Hindi states.
    "Rajasthan", "Uttar Pradesh", "Haryana", "Bihar", "Himachal Pradesh", "Uttarakhand", "NCT of Delhi",
    # Wave 2 (26 Dec): Gujarat, Punjab, the South, Bengal.
    "Gujarat", "Punjab", "Karnataka", "Telangana", "Andhra Pradesh", "Tamil Nadu", "West Bengal",
    # Wave 3 (31 Dec).
    "Odisha", "Assam", "Tripura", "Jammu and Kashmir", "Goa", "Manipur", "Meghalaya", "Nagaland",
]
# Some government servers refuse plain script traffic but answer a browser.
HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/124.0 Safari/537.36"
    ),
    "Accept": "application/json",
}
MIN_PRICE = 20  # under ₹20 a quintal is always a data error

ALL_STATES = [
    "Andhra Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat",
    "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand",
    "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
    "Meghalaya", "Mizoram", "Nagaland", "NCT of Delhi", "Odisha", "Punjab",
    "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura",
    "Uttar Pradesh", "Uttarakhand", "West Bengal",
]


def slug(text):
    out = []
    for ch in text.strip().lower():
        out.append(ch if ch.isalnum() else "_")
    return "_".join(part for part in "".join(out).split("_") if part)


def _state_key(name):
    return re.sub(r"[^a-z]", "", (name or "").lower().replace("&", "and"))


def only_state(rows, state):
    """The government API's state filter matches words, not the whole name:
    "Madhya Pradesh" also brings Uttar, Himachal and Andhra Pradesh, and
    "Jammu and Kashmir" brings Andaman and Nicobar. Keep only rows that are
    really this state's (rows without a state field are kept)."""
    want = _state_key(state)
    return [r for r in rows if not r.get("state") or _state_key(r.get("state")) == want]


def get_page(api_key, state, offset):
    """One page, with patience. The government API is often slow, so a
    single timeout must not throw away the whole day."""
    params = {
        "api-key": api_key,
        "format": "json",
        "limit": PAGE_SIZE,
        "offset": offset,
        "filters[state]": state,
    }
    last_error = None
    for attempt in range(1, ATTEMPTS + 1):
        try:
            response = requests.get(BASE_URL, params=params, headers=HEADERS, timeout=TIMEOUT)
            response.raise_for_status()
            return response.json()
        except Exception as error:
            # The error text carries the request URL, key included. GitHub
            # masks secrets in this public log, but never rely on that alone.
            error = RuntimeError(scrub(error, api_key))
            last_error = error
            # 502/503 means the government server is busy, not that we asked
            # wrongly — so wait longer each time instead of giving up.
            if attempt == ATTEMPTS:
                break  # no point waiting after the last try
            wait = 5 * attempt
            print(f"    {state}: attempt {attempt}/{ATTEMPTS} failed ({error}); waiting {wait}s")
            time.sleep(wait)
    raise last_error


def fetch_state(api_key, state):
    """Every price row for one state, across all pages."""
    rows = []
    for page in range(MAX_PAGES):
        data = get_page(api_key, state, page * PAGE_SIZE)
        batch = data.get("records") or []
        rows.extend(batch)
        total = int(data.get("total") or len(rows))
        if len(rows) >= total or not batch:
            break
        time.sleep(1)  # be gentle with the government API
    return rows


LIVE_PART_ROWS = 1500  # keeps each Firestore document well under its 1 MB limit


def iso_date(text):
    """'25/09/2026' -> '2026-09-25' (what the app's cache format expects)."""
    parts = (text or "").strip().split("/")
    if len(parts) != 3:
        return None
    day, month, year = parts
    return f"{year}-{month.zfill(2)}-{day.zfill(2)}"


def compact_rows(rows, state):
    """Government rows in the app's short cache format."""
    out = []
    for row in rows:
        try:
            modal = float(row.get("modal_price") or 0)
            low = float(row.get("min_price") or 0)
            high = float(row.get("max_price") or 0)
        except (TypeError, ValueError):
            continue
        crop = (row.get("commodity") or "").strip()
        if not crop or modal < MIN_PRICE:
            continue
        item = {
            "c": crop,
            "m": (row.get("market") or "").strip(),
            "s": state,
            "d": (row.get("district") or "").strip(),
            "v": (row.get("variety") or "").strip(),
            "mn": low,
            "mx": high,
            "mo": modal,
        }
        date = iso_date(row.get("arrival_date"))
        if date:
            item["dt"] = date
        arrivals = row.get("arrivals")
        if isinstance(arrivals, (int, float)) and arrivals > 0:
            item["a"] = arrivals
        # The other government source said something quite different for
        # this mandi, crop and day: the app shows both numbers.
        cross = row.get("cross")
        if isinstance(cross, (int, float)) and cross > 0:
            item["x"] = cross
        out.append(item)
    return out


def newest_day(rows):
    """The latest arrival date in the rows. The archive is filed under the
    day the mandis reported, not the day the job ran — a 7 am run carries
    yesterday's prices and must not file them as today's."""
    days = [d for d in (iso_date(r.get("arrival_date")) for r in rows) if d]
    return max(days) if days else None


def save_live(db, state, rows):
    """Today's rows for every phone to read: live/{state} + parts."""
    scope = slug(state)
    compact = compact_rows(rows, state)
    if not compact:
        return
    ref = db.collection("live").document(scope)
    parts = [compact[i:i + LIVE_PART_ROWS] for i in range(0, len(compact), LIVE_PART_ROWS)]
    for index, chunk in enumerate(parts):
        ref.collection("parts").document(str(index)).set({"r": chunk})
    # The meta document goes last: phones never see a half-written day.
    ref.set({"at": firestore.SERVER_TIMESTAMP, "parts": len(parts), "rows": len(compact)})
    print(f"  {state}: live feed updated ({len(compact)} rows, {len(parts)} part(s))")


MANDI_DAYS_KEEP = 90  # about three months: enough weeks to see each mandi's usual closed day


def save_mandi_days(db, state, rows):
    """Which days each mandi reported, kept for about three months:
    mandi_days/{state} → {"m": [{"n": market, "d": "2026-10-01,2026-10-02,…"}]}.
    Weeks of this show each mandi's usual closed day, so the app can later
    say "आज मंडी बंद है" instead of letting an old price look like today's.
    A list, not a map: mandi names carry dots and brackets."""
    seen = defaultdict(set)
    for row in rows:
        market = (row.get("market") or "").strip()
        day = iso_date(row.get("arrival_date"))
        if market and day:
            seen[market].add(day)
    if not seen:
        return
    ref = db.collection("mandi_days").document(slug(state))
    snap = ref.get()
    old = {}
    if snap.exists:
        for item in (snap.to_dict() or {}).get("m") or []:
            if isinstance(item, dict) and item.get("n"):
                old[item["n"]] = set(filter(None, str(item.get("d") or "").split(",")))
    cutoff = (datetime.now(timezone.utc) - timedelta(days=MANDI_DAYS_KEEP)).strftime("%Y-%m-%d")
    merged = []
    for market in sorted(set(old) | set(seen)):
        days = sorted(d for d in old.get(market, set()) | seen.get(market, set()) if d >= cutoff)
        if days:
            merged.append({"n": market, "d": ",".join(days)})
    ref.set({"m": merged, "at": firestore.SERVER_TIMESTAMP})
    print(f"  {state}: mandi days updated ({len(seen)} mandis in this run, {len(merged)} kept)")


def summarise(rows):
    """Crop -> (average modal price, number of mandis) on that crop's
    newest reported date. The mandi count lets phones ignore a price that
    stands on a single mandi."""
    by_crop = defaultdict(list)
    for row in rows:
        crop = (row.get("commodity") or "").strip()
        date = (row.get("arrival_date") or "").strip()
        market = (row.get("market") or "").strip()
        try:
            price = float(row.get("modal_price") or 0)
        except (TypeError, ValueError):
            continue
        if not crop or price < MIN_PRICE:
            continue
        by_crop[crop].append((date, price, market))

    def sort_key(date_text):
        # dates arrive as DD/MM/YYYY
        parts = date_text.split("/")
        return (parts[2], parts[1], parts[0]) if len(parts) == 3 else ("", "", "")

    prices = {}
    for crop, entries in by_crop.items():
        newest = max(sort_key(d) for d, _, _ in entries)
        same_day = sane([(p, m) for d, p, m in entries if sort_key(d) == newest])
        if same_day:
            average = round(sum(p for p, _ in same_day) / len(same_day), 2)
            markets = {m for _, m in same_day if m}
            mandis = len(markets) or 1
            districts = sum(1 for m in markets if m.endswith("(district)"))
            prices[crop] = (average, mandis, districts)
    return prices


def sane(pairs):
    """Leave out a price far from every other mandi's that day (under 40% or
    over 250% of the middle one). The app uses the same rule, so the phone
    and the archive agree."""
    if len(pairs) < 3:
        return pairs
    middle = sorted(p for p, _ in pairs)[len(pairs) // 2]
    if middle <= 0:
        return pairs
    kept = [(p, m) for p, m in pairs if middle * 0.4 <= p <= middle * 2.5]
    return kept or pairs


MOVE_MAX_GAP_DAYS = 7  # a mandi's "previous day" is at most a week back
MOVE_WILD_PCT = 60.0  # one mandi moving more than this is likely a typing slip


def fair_moves(rows, day, min_mandis=3):
    """How each crop's price moved on `day`, told fairly (owner, 28 Oct
    2026) — the same rule as the app's PriceCompare: every mandi (and
    variety) is compared only with its own previous market day (within a
    week), odd prices and district averages left out, and the crop's move
    is the middle of those mandi moves. Comparing today's average with
    yesterday's would show a change in WHICH mandis reported as a price move.
    Crop -> (percent, mandis compared, previous day 'YYYY-MM-DD'), only for
    crops with at least `min_mandis` mandis on both days."""
    from datetime import date as _date

    def to_date(text):
        try:
            y, m, d = (int(x) for x in text.split("-"))
            return _date(y, m, d)
        except (ValueError, AttributeError):
            return None

    # crop -> day -> [(price, key)]
    by_crop_day = defaultdict(lambda: defaultdict(list))
    for row in rows:
        crop = (row.get("commodity") or "").strip()
        market = (row.get("market") or "").strip()
        when = iso_date(row.get("arrival_date"))
        try:
            price = float(row.get("modal_price") or 0)
        except (TypeError, ValueError):
            continue
        if not crop or not market or not when or price < MIN_PRICE or market.endswith("(district)"):
            continue
        key = ((row.get("district") or "").strip(), market, (row.get("variety") or "").strip())
        by_crop_day[crop][when].append((price, key))

    target = to_date(day)
    if target is None:
        return {}
    out = {}
    for crop, days in by_crop_day.items():
        if day not in days:
            continue
        # Each day's odd prices out (the same `sane` rule as the averages).
        per_key = defaultdict(dict)  # key -> day -> [prices]
        for when, pairs in days.items():
            for price, key in sane(pairs):
                per_key[key].setdefault(when, []).append(price)
        moves = []
        befores = defaultdict(int)
        for key, by_day in per_key.items():
            now_prices = by_day.get(day)
            if not now_prices:
                continue
            earlier = []
            for when in by_day:
                d = to_date(when)
                if d is not None and d < target and (target - d).days <= MOVE_MAX_GAP_DAYS:
                    earlier.append(when)
            if not earlier:
                continue
            prev_day = max(earlier)
            before = sum(by_day[prev_day]) / len(by_day[prev_day])
            now = sum(now_prices) / len(now_prices)
            if before <= 0:
                continue
            pct = (now - before) / before * 100
            if abs(pct) > MOVE_WILD_PCT:
                continue
            moves.append(pct)
            befores[prev_day] += 1
        if len(moves) < min_mandis:
            continue
        moves.sort()
        n = len(moves)
        middle = moves[n // 2] if n % 2 else (moves[n // 2 - 1] + moves[n // 2]) / 2
        usual = max(befores.items(), key=lambda kv: (kv[1], kv[0]))[0]
        out[crop] = (round(middle, 2), n, usual)
    return out


# Every kept day of one scope in ONE document (owner, 11 Nov 2026): phones
# read prices/{scope}/days/_history — one read — instead of the 90 day
# documents (~180 reads per app start for state + district, which would
# have used up Spark's 50,000 free reads a day at ~250 farmers a day). It
# sits in the days collection, so the existing read rule covers it, and it
# has no "d" field, so every query ordered or filtered by "d" (old apps,
# save_popular) never sees it.
HISTORY_DOC = "_history"
HISTORY_DAYS = 90


def merge_history(days, table, day, prices, keep=HISTORY_DAYS):
    """The history with one day's prices put in (replacing that day).
    days: ["2026-08-14", …] ascending · table: {crop: [price per day, 0 =
    none]} · prices: {crop: price}. Returns (days, [{"n": crop, "p": […]}]),
    the newest `keep` days, crops A–Z — a list of maps, since Firestore takes
    no list inside a list."""
    by_day = {d: {} for d in days}
    for name, row in table.items():
        for d, p in zip(days, row):
            if p:
                by_day[d][name] = p
    by_day[day] = {n: p for n, p in prices.items() if p}
    kept = sorted(by_day)[-keep:]
    names = sorted({n for d in kept for n in by_day[d]})
    return kept, [{"n": n, "p": [by_day[d].get(n, 0) for d in kept]} for n in names]


def update_history(db, scope, day, items):
    """Puts one filed day (its "c" items) into prices/{scope}/days/_history:
    one read and one write per scope per run. The first time, it is built
    from the day documents already filed (up to 90 reads, once)."""
    days_ref = db.collection("prices").document(scope).collection("days")
    ref = days_ref.document(HISTORY_DOC)
    snap = ref.get()
    days, table = [], {}
    if snap.exists:
        data = snap.to_dict() or {}
        days = list(data.get("days") or [])
        table = {c["n"]: list(c.get("p") or []) for c in data.get("c") or [] if isinstance(c, dict) and c.get("n")}
    else:
        for doc in days_ref.order_by("d", direction=firestore.Query.DESCENDING).limit(HISTORY_DAYS).stream():
            d = (doc.to_dict() or {})
            if not d.get("d"):
                continue
            prices = {i.get("n"): i.get("p") for i in d.get("c") or [] if isinstance(i, dict) and i.get("n")}
            days, rows = merge_history(days, table, d["d"], prices)
            table = {r["n"]: r["p"] for r in rows}
    prices = {i.get("n"): i.get("p") for i in items if isinstance(i, dict) and i.get("n") and i.get("p")}
    days, rows = merge_history(days, table, day, prices)
    ref.set({"v": 1, "at": firestore.SERVER_TIMESTAMP, "from": days[0], "to": days[-1], "days": days, "c": rows})


def save_prices(db, state, prices, day, scope=None, label=None, moves=None):
    """Write the day's prices, keeping whichever copy is richer. `scope` is
    the archive's document ("maharashtra", or "maharashtra__jalgaon" for a
    district); the state's own by default. `moves` (fair_moves) go on each
    crop as f = percent, fk = mandis compared, fb = the previous day."""
    scope = scope or slug(state)
    state = label or state
    moves = moves or {}
    doc = db.collection("prices").document(scope).collection("days").document(day)

    def with_move(name, item):
        move = moves.get(name)
        if move:
            item = dict(item, f=move[0], fk=move[1], fb=move[2])
        return item

    payload = {
        "d": day,
        "at": firestore.SERVER_TIMESTAMP,
        "c": [with_move(name, dict({"n": name, "p": price, "k": mandis}, **({"kd": districts} if districts else {})))
              for name, (price, mandis, districts) in sorted(prices.items())],
    }

    existing = doc.get()
    if existing.exists:
        old = existing.to_dict() or {}
        stored = old.get("c") or []
        if len(stored) > len(payload["c"]):
            # A fuller copy is already filed: keep it, only add the moves.
            if moves:
                patched = [with_move(item.get("n"), item) if isinstance(item, dict) else item for item in stored]
                doc.update({"c": patched})
                print(f"  {state}: kept the fuller copy ({len(stored)} crops), added {len(moves)} fair moves")
            else:
                print(f"  {state}: phones already saved a fuller copy ({len(stored)} crops)")
            _history(db, scope, day, stored, state)
            return
    doc.set(payload)
    print(f"  {state}: saved {len(payload['c'])} crops for {day} ({len(moves)} fair moves)")
    _history(db, scope, day, payload["c"], state)


def _history(db, scope, day, items, label):
    """update_history, never stopping the run if it fails (phones then read
    the day documents, as before)."""
    try:
        update_history(db, scope, day, items)
    except Exception as e:  # noqa: BLE001
        print(f"  {label}: history document not updated ({type(e).__name__}: {str(e)[:120]})")


def save_district_prices(db, state, rows):
    """Each district's day prices: prices/{state}__{district}/days/{day} —
    the history behind a farmer's own-district chart. Phones used to write
    these; since the 19 Oct 2026 rules the archive is server-only, so the
    job files them now (open states only, to stay inside the free quota).
    Same district names and slugs as the app (MarketRepository: the rows'
    own district → PriceArchive.scopeId)."""
    by_district = defaultdict(list)
    for row in rows:
        district = (row.get("district") or "").strip()
        if district:
            by_district[district].append(row)
    saved = 0
    for district, district_rows in sorted(by_district.items()):
        day = newest_day(district_rows)
        # Only that day's rows: rows kept from earlier days (keep_fuller)
        # must not be filed as today's prices.
        prices = summarise([r for r in district_rows if iso_date(r.get("arrival_date")) == day])
        if not prices or not day:
            continue
        save_prices(db, state, prices, day, scope=f"{slug(state)}__{slug(district)}", label=f"{state} / {district}",
                    moves=fair_moves(district_rows, day, min_mandis=2))
        saved += 1
    print(f"  {state}: district archives checked ({saved} districts)")
    return saved


# An earlier day with fewer crops than this is mostly late reports from a
# few districts; filing it would draw a misleading point in the history.
MIN_BACKFILL_CROPS = 20

# Where the second source is richer than data.gov.in, it comes first.
RICHER_SECOND = {"Maharashtra": "msamb"}

# States with a second, independent source for the days data.gov.in is down.
SECOND_SOURCES = {
    "Maharashtra": msamb.fetch_rows,
    # eNAM names only the mandi; enam.py finds its district (data/towns_*.json).
    **{state: (lambda log=print, _s=state: enam.fetch_rows(_s, log=log)) for state in enam.ENAM_STATES},
}


def scrub(error, api_key=""):
    """An error as text that is safe to show anywhere: never the API key
    (requests puts the whole URL, key included, into its messages)."""
    text = str(error)
    text = re.sub(r"(api-key=)[^&\s]+", r"\1***", text)
    if api_key:
        text = text.replace(api_key, "***")
    return text[:300]


def backfill(db, state, rows, newest, result=None):
    """The second source keeps a few days; file the earlier ones too, so the
    history a phone reads has no hole where the national API was down. Each
    earlier day also gets its fair moves (against the day before it): a
    midday run's newest day is still thin, and the morning message reads
    yesterday's full day."""
    by_day = defaultdict(list)
    for row in rows:
        day = iso_date(row.get("arrival_date"))
        if day and day != newest:
            by_day[day].append(row)
    for day, day_rows in sorted(by_day.items()):
        prices = summarise(day_rows)
        if len(prices) < MIN_BACKFILL_CROPS:
            print(f"  {state}: skipped {day} — only {len(prices)} crops reported")
            continue
        try:
            moves = fair_moves(rows, day, min_mandis=3)
            if result is not None:
                result.setdefault("back_moves", {})[day] = len(moves)
            save_prices(db, state, prices, day, moves=moves)
        except Exception as error:
            print(f"  {state}: could not backfill {day} — {error}")


def previous_rows(db, state):
    """What phones read before this run (live/{state}), back in the
    government API's row format."""
    ref = db.collection("live").document(slug(state))
    meta = ref.get().to_dict() or {}
    out = []
    for index in range(int(meta.get("parts") or 0)):
        part = ref.collection("parts").document(str(index)).get().to_dict() or {}
        for item in part.get("r") or []:
            date = str(item.get("dt") or "")
            if not isinstance(item, dict) or len(date) != 10:
                continue
            row = {
                "state": state,
                "commodity": item.get("c"),
                "market": item.get("m"),
                "district": item.get("d"),
                "variety": item.get("v"),
                "min_price": item.get("mn"),
                "max_price": item.get("mx"),
                "modal_price": item.get("mo"),
                "arrival_date": f"{date[8:10]}/{date[5:7]}/{date[0:4]}",
            }
            if item.get("a"):
                row["arrivals"] = item["a"]
            out.append(row)
    return out


KEEP_DAYS = 3  # a mandi's last price stays on phones this long if a run misses it


def _mandi_crop(row):
    return (crops.key(row.get("district")), crops.key(row.get("market")), crops.key(row.get("commodity")))


def keep_fuller(db, state, rows, keep_previous=False):
    """A thin run must never wipe a full day. data.gov.in only holds today's
    rows and fills up during the day, so an early run sees a handful; before
    this, that handful replaced yesterday's full list and phones fell back to
    old prices (26 Oct 2026: every state but Maharashtra had 0 rows at 6 am).
    Now each mandi's crop keeps its last row (up to KEEP_DAYS old) until a
    newer one comes. Each row keeps its own date."""
    try:
        old = crops.canon_rows(previous_rows(db, state))
    except Exception as error:
        print(f"  {state}: could not read the previous copy — {error}")
        return rows
    newest = newest_day(rows)
    if not old or not newest:
        return rows
    cutoff = (datetime.strptime(newest, "%Y-%m-%d") - timedelta(days=KEEP_DAYS)).strftime("%Y-%m-%d")
    have = {_mandi_crop(r) for r in rows}
    kept = []
    for row in old:
        day = iso_date(row.get("arrival_date"))
        if day and cutoff <= day <= newest and _mandi_crop(row) not in have:
            kept.append(row)
            have.add(_mandi_crop(row))
    previous = []
    if keep_previous:
        # Open states: each mandi's crop also keeps its day before, so the
        # app can compare a mandi with itself ("क्या चढ़ा, क्या गिरा" — the
        # same mandis on both days, owner 26 Oct 2026).
        days_now = defaultdict(set)
        for r in rows:
            days_now[_mandi_crop(r)].add(iso_date(r.get("arrival_date")))
        best = {}
        for row in old:
            day = iso_date(row.get("arrival_date"))
            key = _mandi_crop(row)
            # Only where this run has a single day for it (data.gov.in); the
            # board already sends several days.
            if not day or day < cutoff or key not in days_now or day in days_now[key] or len(days_now[key]) != 1:
                continue
            if day < max(d for d in days_now[key] if d):
                if key not in best or day > best[key][0]:
                    best[key] = (day, [row])
                elif day == best[key][0]:
                    best[key][1].append(row)
        for _, group in best.values():
            previous.extend(group)
    if kept or previous:
        print(f"  {state}: kept {len(kept)} earlier rows (mandi crops not in this run)"
              f"{f', {len(previous)} day-before rows' if previous else ''}")
    return rows + kept + previous


def merge_sources(main_rows, extra_rows):
    """The richer source first; the other adds only the crops it has that
    the first doesn't, district by district and day by day — so a mandi is
    never counted twice under two spellings of its name."""
    if not main_rows:
        return extra_rows or []
    have = {(crops.key(r.get("district")), crops.key(r.get("commodity")), iso_date(r.get("arrival_date")))
            for r in main_rows}
    added = [r for r in (extra_rows or [])
             if (crops.key(r.get("district")), crops.key(r.get("commodity")), iso_date(r.get("arrival_date"))) not in have]
    return main_rows + added


# States where a second source can check the national feed, mandi by mandi.
CROSS_CHECKS = {
    "Maharashtra": msamb.fetch_mandi_rows,
}
CROSS_GAP = 0.20  # more than 20% apart on the same mandi, crop and day


def _cross_key(row):
    """(district, market, crop, day) with spacing and brackets ignored:
    "Jalgaon(Masawat)" and "Jalgaon (Masawat)" are the same mandi."""
    def plain(text):
        return re.sub(r"[^a-z0-9]", "", (text or "").lower())
    return (plain(row.get("district")), plain(row.get("market")),
            (row.get("commodity") or "").strip().lower(), iso_date(row.get("arrival_date")))


def _middle(values):
    values = sorted(values)
    return values[len(values) // 2] if values else 0


def cross_check(state, rows, fetch=None, log=print):
    """Marks national-feed rows whose price the state board reports very
    differently (row["cross"] = the board's price). Nothing is changed or
    dropped: a farmer seeing both numbers can ask at the mandi. Returns
    (mandi-crop-days compared, how many differ)."""
    fetch = fetch or CROSS_CHECKS.get(state)
    if fetch is None or not rows:
        return (0, 0)
    try:
        other = fetch(log=log)
    except Exception as error:
        log(f"  {state}: cross-check skipped — {error}")
        return (0, 0)

    def modal(row):
        try:
            return float(row.get("modal_price") or 0)
        except (TypeError, ValueError):
            return 0.0

    theirs = defaultdict(list)
    for row in other:
        key = _cross_key(row)
        if key[3] and modal(row) >= MIN_PRICE:
            theirs[key].append(modal(row))
    ours = defaultdict(list)
    for row in rows:
        key = _cross_key(row)
        if key in theirs and modal(row) >= MIN_PRICE:
            ours[key].append(row)

    differ = 0
    for key, mine in ours.items():
        a = _middle([modal(r) for r in mine])
        b = _middle(theirs[key])
        if a <= 0 or b <= 0:
            continue
        if abs(a - b) / min(a, b) > CROSS_GAP:
            differ += 1
            for row in mine:
                row["cross"] = round(b)
    log(f"  {state}: cross-checked {len(ours)} mandi prices with the state board — {differ} differ by over 20%")
    return (len(ours), differ)


def notify(state, day, kind, hour=None):
    """Wake every phone in the state. The phone does the rest.
    kind "prices": evening alerts, to prices_<state>.
    kind "brief": the morning summary, to brief_<state>_<hour> — each phone
    listens only at the hour its farmer chose."""
    scope = slug(state)
    topic = f"brief_{scope}_{hour}" if kind == "brief" else f"prices_{scope}"
    messaging.send(messaging.Message(
        topic=topic,
        data={"type": kind, "state": scope, "date": day},
        android=messaging.AndroidConfig(priority="high"),
    ))
    print(f"  {state}: {kind} push sent to {topic}")


POPULAR_DAYS = 30


def save_popular(db, state):
    """Which crops each district really trades — popular/{state}: for every
    district (archive slug), crops by how many of the last 30 days a mandi
    reported them: [{"n": crop, "d": days, "m": mandi-days}], most first. Phones read it once a day and put the farmer's own
    district's crops first (owner, 26 Oct 2026). Public prices only."""
    base = slug(state)
    # The last 30 dates, today included: "d >= today - 30" held 31, and the
    # app said "31 of 30 days" (22 Nov 2026).
    since = (datetime.now(timezone.utc) - timedelta(days=POPULAR_DAYS - 1)).strftime("%Y-%m-%d")

    def ranked(scope):
        seen = defaultdict(dict)  # crop -> {day: mandis}
        for doc in db.collection("prices").document(scope).collection("days").where("d", ">=", since).stream():
            data = doc.to_dict() or {}
            day = data.get("d") or doc.id
            for item in data.get("c") or []:
                name = crops.canon(item.get("n"))
                if name:
                    seen[name][day] = max(seen[name].get(day, 0), int(item.get("k") or 1))
        # d = days reported, m = mandi-days (a crop four mandis trade daily
        # ranks above one a single fruit market lists daily). A list of maps:
        # Firestore takes no list inside a list.
        rows = [{"n": n, "d": len(days), "m": sum(days.values())} for n, days in seen.items()]
        return sorted(rows, key=lambda r: (-r["m"], -r["d"], r["n"]))

    districts = {}
    for ref in db.collection("prices").list_documents():
        if ref.id.startswith(base + "__"):
            crop_days = ranked(ref.id)
            if crop_days:
                districts[ref.id[len(base) + 2:]] = crop_days
    whole = ranked(base)
    db.collection("popular").document(base).set({
        "at": firestore.SERVER_TIMESTAMP,
        "days": POPULAR_DAYS,
        "state": whole,
        "districts": districts,
    })
    print(f"  {state}: popular crops saved ({len(whole)} state-wide, {len(districts)} districts)")


def save_status(db, mode, took, api_down, results, phone=0, clock=None):
    """How this run went, per state — for Khalihan Admin (Firestore
    status/daily, staff only) and for whoever maintains this job
    (status.json, which the workflow pushes to the "status" branch).
    Errors are scrubbed: no keys, ever."""
    status = {
        "at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "mode": mode,
        "took_s": took,
        "gov_api_down": bool(api_down),
        "phone_states": phone,  # states that came from the collector's feed
        # When the Mumbai collector last uploaded (None = no feed read).
        # Admin turns red when it's older than 12 hours.
        "feed_at": feed.last_made,
        # The farmers' clock in Google Cloud, as this run found it (None: no
        # record yet): alive, each slot's last day, its last send.
        "clock": clock,
        "states": {
            r["state"]: {"source": r["source"], "rows": r["rows"], "error": r["error"],
                         **({"districts": r["districts"]} if "districts" in r else {}),
                         **{k: r[k] for k in ("moves", "day", "day_crops", "back_moves") if k in r}}
            for r in results
        },
    }
    try:
        with open("status.json", "w", encoding="utf-8") as fh:
            json.dump(status, fh, ensure_ascii=False, indent=1)
    except OSError as error:
        print(f"status.json not written — {error}")
    try:
        db.collection("status").document("daily").set({**status, "at": firestore.SERVER_TIMESTAMP})
    except Exception as error:
        print(f"status/daily not saved — {error}")


# The first collector run (19 Oct 2026) filed rows of several states under
# each "Pradesh" state and Andaman's under Jammu and Kashmir. Once: drop that
# day's summary (a richer-looking wrong copy would otherwise be kept) and the
# mandis it added, so this run files the right rows. Guarded by a flag.
MIXED_DAY = "2026-10-19"
MIXED_STATES = ["Andhra Pradesh", "Himachal Pradesh", "Madhya Pradesh", "Uttar Pradesh", "Jammu and Kashmir"]


def repair_mixed_day(db):
    flag = db.collection("status").document("repairs")
    try:
        snap = flag.get()
        if snap.exists and (snap.to_dict() or {}).get("mixed_2026_10_19"):
            return
        for state in MIXED_STATES:
            scope = slug(state)
            db.collection("prices").document(scope).collection("days").document(MIXED_DAY).delete()
            ref = db.collection("mandi_days").document(scope)
            doc = ref.get()
            if doc.exists:
                kept = [m for m in (doc.to_dict() or {}).get("m") or []
                        if isinstance(m, dict) and str(m.get("d") or "") != MIXED_DAY]
                ref.set({"m": kept, "at": firestore.SERVER_TIMESTAMP})
            print(f"Repair: {state} — {MIXED_DAY} summary and its new mandis removed")
        flag.set({"mixed_2026_10_19": True, "at": firestore.SERVER_TIMESTAMP}, merge=True)
    except Exception as error:
        print(f"Repair not done — {error}")


def main():
    api_key = os.environ.get("DATA_GOV_IN_API_KEY", "").strip()
    service_account = os.environ.get("FIREBASE_SERVICE_ACCOUNT", "").strip()
    if not api_key or not service_account:
        sys.exit("DATA_GOV_IN_API_KEY and FIREBASE_SERVICE_ACCOUNT must both be set.")

    states = [s.strip() for s in os.environ.get("STATES", "").split(",") if s.strip()]
    if not states:
        states = ALL_STATES

    # refresh: files the prices (every timed run but one)
    # morning: the same, plus the day's chores (district crop lists)
    # evening, brief7, brief8: by hand only since 31 Dec 2026 — evening files
    # prices and sends the price-alert push; brief7 / brief8 fetch nothing and
    # only wake the phones whose farmers chose 7 or 8.
    # Which push a run sends is decided just below, not by the mode alone.
    mode = (os.environ.get("MODE") or "refresh").strip().lower()
    if mode not in ("morning", "evening", "refresh", "brief7", "brief8"):
        mode = "refresh"

    firebase_admin.initialize_app(credentials.Certificate(json.loads(service_account)))
    day = datetime.now(timezone.utc).astimezone().strftime("%Y-%m-%d")
    db = firestore.client()

    # Who wakes the phones (31 Dec 2026). GitHub starts these runs hours late,
    # so the farmers' clock in Google Cloud sends the morning brief and the
    # evening price push at their hour (functions/alerts/clock_core.py). While
    # it runs, this job only files prices. When it does not, this job is the
    # spare: each push once a day, inside decent hours, never at night. A run
    # started by hand sends what its mode says.
    started_at = datetime.now(timezone.utc)
    by_hand = (os.environ.get("BY_HAND") or "").strip() == "1"
    try:
        clock_mem = clock_core.read(db)
    except Exception as error:
        clock_mem = None
        print(f"status/clock not read — {error}")
    india_day, plan = clock_core.job_plan(mode, started_at, clock_mem, by_hand=by_hand)
    # What the clock says it sent, for this log and status.json: the only
    # place outside Google Cloud where "did the 6 o'clock message go?" shows.
    clock_note = None
    if clock_mem:
        last_at = clock_mem.get("line_at")
        clock_note = {
            "alive": clock_core.alive(clock_mem, started_at),
            "sent": {str(k): str(v) for k, v in sorted((clock_mem.get("sent") or {}).items())},
            "last": str(clock_mem.get("line") or ""),
            "last_at": last_at.astimezone(clock_core.IST).strftime("%Y-%m-%d %H:%M India") if hasattr(last_at, "astimezone") else "",
        }
        # Plain words, no braces: GitHub's log blanks out brackets that also
        # occur in a stored key.
        print("The clock's record: " + ("running" if clock_note["alive"] else "NOT running")
              + "; sent " + (", ".join(f"{k} on {v}" for k, v in clock_note["sent"].items()) or "nothing yet")
              + "; last: " + (clock_note["last"] or "none") + (f" ({clock_note['last_at']})" if clock_note["last_at"] else ""))
    india_time = started_at.astimezone(clock_core.IST).strftime("%H:%M")
    if plan:
        print(f"Pushes from this run ({india_time} India): {', '.join(slot for slot, _, _ in plan)}")
    elif clock_core.alive(clock_mem, started_at):
        print(f"No push from this run ({india_time} India): the clock in Google Cloud sends them on time.")
    else:
        print(f"No push from this run ({india_time} India): nothing is due at this hour, or it has gone today.")

    def sent_ok(failed_states):
        """Remember what went, unless nothing could be sent at all."""
        if plan and failed_states < len(states):
            try:
                clock_core.mark(db, [slot for slot, _, _ in plan], india_day, datetime.now(timezone.utc))
            except Exception as error:
                print(f"status/clock not saved — {error}")

    if mode in ("brief7", "brief8"):
        # No fetching in these two: only the push, if one is this run's to send.
        failures = 0
        for state in states:
            for _slot, kind, hour in plan:
                try:
                    notify(state, day, kind, hour=hour)
                except Exception as error:
                    failures += 1
                    print(f"{state}: PUSH FAILED — {error}")
                    break
        print(f"Done. {len(plan)} push(es) per state, {failures} state(s) failed.")
        sent_ok(failures)
        if plan and failures == len(states):
            sys.exit(1)
        return

    print(f"Khalihan {mode} job for {day} — {len(states)} states")
    # Rows the collector (a phone on a home connection) read from
    # data.gov.in — used first, since the API turns this server away.
    from_phone = feed.load(log=print)
    repair_mixed_day(db)

    # District histories only for the states farmers can pick (Admin →
    # Switches → States); Maharashtra always.
    open_states = {"Maharashtra"}
    try:
        cfg = db.collection("config").document("app").get().to_dict() or {}
        open_states |= {str(s) for s in (cfg.get("launch_states") or []) if s}
        # States open from an app build onward (Admin → Switches → States,
        # app 1.0.12+): {state: build}.
        open_states |= {str(s) for s in (cfg.get("launch_from") or {}) if s}
        # The next states to open get their district histories and popular
        # crops a few weeks early, so each opens with its own crops first
        # (owner, 12 Dec 2026: one state a week).
        open_states |= set(PREPARE_STATES) | {str(s) for s in (cfg.get("prepare_states") or []) if s}
    except Exception as error:
        print(f"Could not read the open states ({error}); district archives for Maharashtra only.")

    # If the first handful of states all fail, the API is down for this run:
    # stop knocking on a closed door and fall straight back to the archive.
    api = {"ok": 0, "failed": 0, "down": False}
    api_lock = threading.Lock()

    def process(state):
        """One state, start to finish. Runs five at a time."""
        result = {"fetch": 0, "push": 0, "state": state, "source": "", "rows": 0, "error": ""}

        # The government API sometimes turns away cloud servers. That must
        # not stop the alerts: phones also save each day's prices, so the
        # data is usually there already.
        prices = {}
        state_day = day
        try:
            phone_rows = crops.canon_rows(only_state(from_phone.get(state) or [], state))
            # Both sources where there are two (owner, 26 Oct 2026: "app dono
            # srot se price le"): Maharashtra's board (MSAMB, about four times
            # the mandis) first, data.gov.in adding the crops the board
            # doesn't have; Madhya Pradesh's eNAM adds to data.gov.in.
            board = None
            if phone_rows and state in SECOND_SOURCES:
                try:
                    board = crops.canon_rows(SECOND_SOURCES[state](log=print) or [])
                except Exception as board_error:
                    print(f"  {state}: second source failed — {board_error}; using the phone's rows")
            if board and state in RICHER_SECOND:
                rows = merge_sources(board, phone_rows)
                source = RICHER_SECOND[state] + "+gov"
            elif board:
                rows = merge_sources(phone_rows, board)
                source = "phone+" + ("msamb" if state == "Maharashtra" else "enam")
                board = None  # data.gov.in leads: still cross-checked below
            elif phone_rows:
                rows = phone_rows
                source = "phone"
            else:
                if api["down"]:
                    raise RuntimeError("skipped — the government API is down this run")
                rows = crops.canon_rows(only_state(fetch_state(api_key, state), state))
                source = "data.gov.in"
                with api_lock:
                    api["ok"] += 1
            if not board:  # the board's own rows need no check against the board
                cross_check(state, rows, log=print)
            rows = keep_fuller(db, state, rows, keep_previous=state in open_states)
            state_day = newest_day(rows) or day
            prices = summarise([r for r in rows if iso_date(r.get("arrival_date")) == state_day])
            print(f"{state}: {len(rows)} rows, {len(prices)} crops on {state_day} ({source})")
            result.update(source=source, rows=len(rows))
            try:
                save_live(db, state, rows)
            except Exception as error:
                print(f"  {state}: could not save the live feed — {error}")
            try:
                save_mandi_days(db, state, rows)
            except Exception as error:
                print(f"  {state}: could not save mandi days — {error}")
            # Earlier days in the rows (the board keeps a few; kept rows)
            # are filed under their own date.
            backfill(db, state, rows, state_day, result)
        except Exception as error:
            rows = []
            with api_lock:
                api["failed"] += 1
                if not api["down"] and api["ok"] == 0 and api["failed"] >= PARALLEL_STATES:
                    api["down"] = True
                    print(f"*** Government API looks down ({api['failed']} states failed, none worked)."
                          " Skipping it for the rest of this run.")
            print(f"{state}: could not read the government API — {error}")
            result["error"] = "data.gov.in: " + scrub(error, api_key)
            # A second, independent source where we have one.
            if state in SECOND_SOURCES:
                try:
                    rows = crops.canon_rows(SECOND_SOURCES[state](log=print) or [])
                except Exception as second_error:
                    print(f"  {state}: second source failed too — {second_error}")
                    result["error"] += " · second source: " + scrub(second_error, api_key)
            if rows:
                rows = keep_fuller(db, state, rows, keep_previous=state in open_states)
                state_day = newest_day(rows) or day
                prices = summarise([r for r in rows if iso_date(r.get("arrival_date")) == state_day])
                print(f"  {state}: {len(rows)} rows, {len(prices)} crops from the second source")
                result.update(source="msamb" if state == "Maharashtra" else "enam", rows=len(rows))
                try:
                    save_live(db, state, rows)
                except Exception as live_error:
                    print(f"  {state}: could not save the live feed — {live_error}")
                try:
                    save_mandi_days(db, state, rows)
                except Exception as days_error:
                    print(f"  {state}: could not save mandi days — {days_error}")
                backfill(db, state, rows, state_day, result)
            else:
                result["fetch"] = 1
                print(f"  {state}: carrying on with whatever the phones saved")

        if prices:
            try:
                moves = fair_moves(rows, state_day, min_mandis=3)
                result["moves"] = len(moves)  # in status.json: crops with a fair move on `day`
                result["day"] = state_day
                result["day_crops"] = len(prices)
                save_prices(db, state, prices, state_day, moves=moves)
            except Exception as error:
                print(f"  {state}: could not save to Firestore — {error}")
        if rows and state in open_states:
            try:
                result["districts"] = save_district_prices(db, state, rows)
            except Exception as error:
                print(f"  {state}: could not save district archives — {error}")
                result["districts"] = -1

        for _slot, kind, hour in plan:
            try:
                notify(state, state_day, kind, hour=hour)
            except Exception as error:
                result["push"] = 1
                print(f"{state}: PUSH FAILED — {error}")
        return result

    started = time.time()
    with ThreadPoolExecutor(max_workers=PARALLEL_STATES) as pool:
        results = list(pool.map(process, states))
    fetch_failures = sum(r["fetch"] for r in results)
    push_failures = sum(r["push"] for r in results)
    print(f"Took {int(time.time() - started)}s for {len(states)} states.")

    print(f"Done. {fetch_failures} state(s) without fresh data, "
          f"{push_failures} push failure(s).")
    save_status(db, mode, int(time.time() - started), api["down"], results, phone=len(from_phone), clock=clock_note)
    sent_ok(push_failures)
    # Once a day (and on the first run after this was added): which crops
    # each district trades, for the app's crop list.
    for state in sorted(open_states & set(states)):
        try:
            snap = db.collection("popular").document(slug(state)).get()
            first = ((snap.to_dict() or {}).get("state") or [{}])[0] if snap.exists else {}
            # Morning, or missing, or still in the older shape (no mandi-days).
            if mode == "morning" or not snap.exists or "m" not in first:
                save_popular(db, state)
        except Exception as error:
            print(f"  {state}: could not save popular crops — {error}")
    if plan and push_failures == len(states):
        sys.exit("No push could be sent — check the Firebase service account.")


if __name__ == "__main__":
    main()
