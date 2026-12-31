"""The farmers' clock: the morning brief and the evening price push at their
hour (owner, 31 Dec 2026: "जो काम है वो शुरू करो").

Why here. GitHub starts the daily job's timed runs hours late — measured
31 Dec 2026: the "6 am" run at 12:29 pm India, the "7 am" one at 1:42 pm, the
"7:30 pm" one at 1:57 am, every day since about 26 Oct 2026. The phone shows
the morning message the moment its push lands, so a farmer's 7 am message
came after lunch, and a price alert could ring at two at night. Cloud
Scheduler calls this function every 10 minutes, on time (main.tick).

What it sends — the same small data messages the daily job sent; the phone
does the rest (app: lib/services/push.dart):
  06:00, 07:00, 08:00 India → brief_<state>_<hour>   {"type": "brief"}
  19:30 India               → prices_<state>         {"type": "prices"}
to every state the daily job files (STATES), each slot once a day. A slot is
sent only within GRACE minutes of its time: a function that was down at seven
does not send the morning message at noon.

What it remembers — status/clock (staff read it; only the server writes):
  {"sent": {slot: "YYYY-MM-DD"}, "seen": time, "line": the last send}

The daily job (daily_prices.py) asks job_plan() what to send itself:
  • this clock alive ("seen" in the last ALIVE_HOURS) → nothing; the job only
    files prices. The prices a push points at are whatever the job filed
    last, as they always were for the 7 and 8 o'clock messages;
  • this clock not running (not deployed yet, or down) → the job is the
    spare: the first run of the India morning sends the briefs, the first run
    of the evening the price push — each once a day ("sent" is shared), and
    never at night, however late GitHub starts the run;
  • started by hand (Actions → Run workflow) → what its mode says, as before.
"""
from datetime import timedelta, timezone

IST = timezone(timedelta(hours=5, minutes=30))

# slot, hour, minute (India), the push's type, the brief's hour
SLOTS = (
    ("brief6", 6, 0, "brief", 6),
    ("brief7", 7, 0, "brief", 7),
    ("brief8", 8, 0, "brief", 8),
    ("evening", 19, 30, "prices", None),
)
GRACE = 45       # minutes after its time a slot may still go
SEEN_EVERY = 60  # minutes between the "I am running" marks
ALIVE_HOURS = 3  # no mark for this long: the daily job takes over

# The spare's hours (India, minutes of the day): the daily job sends only
# inside these when this clock is not running.
MORNING = (5 * 60, 12 * 60)
EVENING = (17 * 60, 21 * 60 + 45)

# Every state the daily job files prices for (daily_prices.ALL_STATES), as the
# app's topic names. tools/test_clock.py holds the two lists together.
STATES = (
    "andhra_pradesh", "assam", "bihar", "chhattisgarh", "goa", "gujarat",
    "haryana", "himachal_pradesh", "jammu_and_kashmir", "jharkhand",
    "karnataka", "kerala", "madhya_pradesh", "maharashtra", "manipur",
    "meghalaya", "mizoram", "nagaland", "nct_of_delhi", "odisha", "punjab",
    "rajasthan", "sikkim", "tamil_nadu", "telangana", "tripura",
    "uttar_pradesh", "uttarakhand", "west_bengal",
)

_BY_SLOT = {key: (key, kind, hour) for key, _h, _m, kind, hour in SLOTS}
_BY_MODE = {"morning": "brief6", "brief7": "brief7", "brief8": "brief8", "evening": "evening"}


def topic(state, kind, hour=None):
    return f"brief_{state}_{hour}" if kind == "brief" else f"prices_{state}"


def due(now, sent):
    """India's date and the slots whose time has just come and that have not
    gone today: [(slot, type, hour)]."""
    india = now.astimezone(IST)
    today = india.date().isoformat()
    out = []
    for key, h, m, kind, hour in SLOTS:
        late = (india - india.replace(hour=h, minute=m, second=0, microsecond=0)).total_seconds() / 60
        if 0 <= late < GRACE and sent.get(key) != today:
            out.append((key, kind, hour))
    return today, out


def run(db, now, send, states=STATES):
    """One pass. Returns a line for the log, "" when there was nothing to do."""
    ref = db.collection("status").document("clock")
    snap = ref.get()
    doc = dict(snap.to_dict() or {}) if snap.exists else {}
    sent = dict(doc.get("sent") or {})
    today, slots = due(now, sent)
    if not slots:
        seen = doc.get("seen")
        if seen is None or not timedelta(0) <= (now - seen) < timedelta(minutes=SEEN_EVERY):
            ref.set({**doc, "seen": now})
        return ""
    parts = []
    for key, kind, hour in slots:
        # Remembered before it goes: a slot is never sent twice, even if this
        # pass is cut short halfway through the states.
        sent[key] = today
        doc = {**doc, "sent": dict(sent), "seen": now}
        ref.set(doc)
        ok, failed = 0, []
        for state in sorted(states):
            try:
                send(topic(state, kind, hour), {"type": kind, "state": state, "date": today})
                ok += 1
            except Exception as e:  # noqa: BLE001 — one state failing must not stop the others
                failed.append(f"{state}: {type(e).__name__}")
        if ok == 0 and failed:
            # Nothing went (Cloud Messaging down): forget it, so the next pass
            # inside the grace time tries again.
            del sent[key]
        part = f"{key} → {ok} states"
        if failed:
            part += " · NOT SENT " + ", ".join(failed)
        parts.append(part)
    line = "clock: " + "; ".join(parts)
    ref.set({**doc, "sent": dict(sent), "line": line, "line_at": now})
    return line


def alive(mem, now, hours=ALIVE_HOURS):
    """Is the clock running? `mem` is status/clock as a dict (or None)."""
    seen = (mem or {}).get("seen")
    return seen is not None and timedelta(0) <= (now - seen) < timedelta(hours=hours)


def job_plan(mode, now, mem, by_hand=False):
    """What the daily job itself sends on this run: India's date and
    [(slot, type, hour)] — see the three cases at the top of this file."""
    india = now.astimezone(IST)
    today = india.date().isoformat()
    if by_hand:
        return today, ([_BY_SLOT[_BY_MODE[mode]]] if mode in _BY_MODE else [])
    if alive(mem, now):
        return today, []
    sent = (mem or {}).get("sent") or {}
    minute = india.hour * 60 + india.minute
    wanted = []
    if MORNING[0] <= minute < MORNING[1]:
        # A run that fetches nothing (the old 7 and 8 o'clock modes) sends
        # only its own hour; any other run, all three.
        wanted = [_BY_MODE[mode]] if mode in ("brief7", "brief8") else ["brief6", "brief7", "brief8"]
    elif EVENING[0] <= minute < EVENING[1] and mode not in ("brief7", "brief8"):
        wanted = ["evening"]
    return today, [_BY_SLOT[key] for key in wanted if sent.get(key) != today]


def read(db):
    """status/clock as a dict, None when it is not there."""
    snap = db.collection("status").document("clock").get()
    return dict(snap.to_dict() or {}) if snap.exists else None


def mark(db, slots, today, now):
    """The daily job sent these itself: the clock (and the job's next run)
    must not send them again today."""
    db.collection("status").document("clock").set(
        {"sent": {key: today for key in slots}, "job_at": now}, merge=True)
