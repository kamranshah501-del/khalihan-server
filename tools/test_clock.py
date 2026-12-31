"""The farmers' clock (functions/alerts/clock_core.py) and what the daily job
sends itself (job_plan): on time from Google Cloud, never at night from GitHub."""
import copy
import os
import sys
import types
from datetime import datetime, timedelta, timezone

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
sys.path.insert(0, ROOT)
sys.path.insert(0, os.path.join(ROOT, 'functions', 'alerts'))

import clock_core as c  # noqa: E402

IST = c.IST


def india(h, m=0, day=31):
    return datetime(2026, 12, day, h, m, tzinfo=IST).astimezone(timezone.utc)


class Doc:
    def __init__(self, store):
        self.store = store

    def get(self):
        s = self.store

        class Snap:
            exists = "v" in s

            def to_dict(self):
                return copy.deepcopy(s.get("v"))
        return Snap()

    def set(self, v, merge=False):
        if merge and "v" in self.store:
            old = self.store["v"]
            for k, val in v.items():
                if isinstance(val, dict) and isinstance(old.get(k), dict):
                    old[k] = {**old[k], **val}
                else:
                    old[k] = val
        else:
            self.store["v"] = copy.deepcopy(v)


class DB:
    def __init__(self):
        self.docs = {}

    def collection(self, name):
        db = self

        class Col:
            def document(self, doc_id):
                return Doc(db.docs.setdefault(f"{name}/{doc_id}", {}))
        return Col()

    @property
    def clock(self):
        return self.docs.get("status/clock", {}).get("v")


def main():
    # 1. due(): each slot in its own 45 minutes, once a day.
    assert c.due(india(5, 59), {}) == ("2026-12-31", [])
    assert c.due(india(6, 0), {}) == ("2026-12-31", [("brief6", "brief", 6)])
    assert c.due(india(6, 40), {})[1] == [("brief6", "brief", 6)]
    assert c.due(india(6, 45), {})[1] == []                       # grace over: not at noon, not at 6:45 either
    assert c.due(india(7, 20), {})[1] == [("brief7", "brief", 7)]
    assert c.due(india(8, 0), {"brief8": "2026-12-31"})[1] == []   # gone today
    assert c.due(india(8, 0), {"brief8": "2026-12-30"})[1] == [("brief8", "brief", 8)]
    assert c.due(india(19, 30), {})[1] == [("evening", "prices", None)]
    assert c.due(india(19, 29), {})[1] == []
    assert c.due(india(1, 57), {})[1] == []                        # the hour GitHub used to ring at
    # India's date, not UTC's: 00:10 India on the 31st is still the 30th in UTC.
    assert c.due(india(0, 10), {})[0] == "2026-12-31"

    # 2. A day of ten-minute passes: four slots, every state, each once.
    db, out = DB(), []
    t = india(0, 0)
    lines = []
    for _ in range(24 * 6):
        line = c.run(db, t, lambda topic, data: out.append((topic, data)))
        if line:
            lines.append((t.astimezone(IST).strftime("%H:%M"), line))
        t += timedelta(minutes=10)
    assert [when for when, _ in lines] == ["06:00", "07:00", "08:00", "19:30"], lines
    assert len(out) == 4 * len(c.STATES), len(out)
    topics = [topic for topic, _ in out]
    assert "brief_maharashtra_6" in topics and "brief_nct_of_delhi_7" in topics and "brief_jammu_and_kashmir_8" in topics
    assert "prices_madhya_pradesh" in topics and len(set(topics)) == len(topics)
    assert out[0][1] == {"type": "brief", "state": "andhra_pradesh", "date": "2026-12-31"}
    assert [d for tpc, d in out if tpc == "prices_goa"] == [{"type": "prices", "state": "goa", "date": "2026-12-31"}]
    assert db.clock["sent"] == {k: "2026-12-31" for k in ("brief6", "brief7", "brief8", "evening")}
    assert "evening → 29 states" in db.clock["line"]
    # "I am running" is marked about hourly between the slots, not every pass.
    assert c.alive(db.clock, india(23, 50))
    # The same passes again the same day: nothing more.
    n = len(out)
    c.run(db, india(6, 0), lambda *a: out.append(a))
    c.run(db, india(19, 30), lambda *a: out.append(a))
    assert len(out) == n
    # Next morning it goes again.
    assert c.run(db, india(6, 0, day=30) + timedelta(days=2), lambda *a: out.append(a)).startswith("clock: brief6")

    # 3. The function was down from 5:50 to 7:20: the 6 o'clock message is not
    #    sent late, the 7 o'clock one is.
    db, out = DB(), []
    line = c.run(db, india(7, 20), lambda topic, data: out.append(topic))
    assert line.startswith("clock: brief7 → 29") and all(tp.endswith("_7") for tp in out), line

    # 4. Cloud Messaging down: nothing went, so the next pass tries again;
    #    one state failing does not stop the others or cause a second send.
    db = DB()

    def broken(topic, data):
        raise RuntimeError("down")
    line = c.run(db, india(6, 0), broken)
    assert "brief6 → 0 states · NOT SENT" in line and "brief6" not in db.clock["sent"], line
    out = []
    assert c.run(db, india(6, 10), lambda topic, data: out.append(topic)).startswith("clock: brief6 → 29")

    db, out = DB(), []

    def one_fails(topic, data):
        if "goa" in topic:
            raise RuntimeError("x")
        out.append(topic)
    line = c.run(db, india(19, 30), one_fails)
    assert "evening → 28 states · NOT SENT goa: RuntimeError" in line, line
    assert c.run(db, india(19, 40), one_fails) == ""

    # 5. alive(): a mark in the last three hours.
    now = india(12, 0)
    assert not c.alive(None, now) and not c.alive({}, now) and not c.alive({"sent": {}}, now)
    assert c.alive({"seen": now - timedelta(minutes=70)}, now)
    assert not c.alive({"seen": now - timedelta(hours=3, minutes=1)}, now)
    assert not c.alive({"seen": now + timedelta(minutes=5)}, now)   # a clock ahead of us is no proof

    # 6. The daily job while the clock runs: no push, whatever the mode or hour.
    mem = {"seen": now - timedelta(minutes=20), "sent": {}}
    for mode in ("morning", "refresh", "evening", "brief7", "brief8"):
        for hh in (2, 6, 8, 12, 19, 23):
            t = india(hh, 30)
            assert c.job_plan(mode, t, {"seen": t - timedelta(minutes=20)}) == ("2026-12-31", []), (mode, hh)

    # 7. The clock is not running (not deployed yet, or down): the job is the
    #    spare. The hours GitHub really started the runs on 30 Dec 2026:
    #    12:29, 13:42, 15:09, 18:32, 22:44 and 01:57 — the two o'clock one must
    #    send nothing; the 18:32 one sends the evening push.
    plan = lambda mode, h, m, mem=None: [s for s, _, _ in c.job_plan(mode, india(h, m), mem)[1]]  # noqa: E731
    assert plan("evening", 1, 57) == []
    assert plan("refresh", 22, 44) == []
    assert plan("morning", 12, 29) == []
    assert plan("refresh", 15, 9) == []
    assert plan("refresh", 18, 32) == ["evening"]
    assert plan("refresh", 21, 44) == ["evening"] and plan("refresh", 21, 45) == []
    # The new, evenly spread runs when GitHub is six and a half hours late
    # (2 am → 8:30, 6 pm → 00:30…) and when it is on time (6:00, 18:00).
    assert plan("refresh", 8, 30) == ["brief6", "brief7", "brief8"]
    assert plan("morning", 6, 0) == ["brief6", "brief7", "brief8"]
    assert plan("refresh", 4, 59) == [] and plan("refresh", 5, 0) == ["brief6", "brief7", "brief8"]
    assert plan("refresh", 11, 59) == ["brief6", "brief7", "brief8"] and plan("refresh", 12, 0) == []
    assert plan("refresh", 18, 0) == ["evening"] and plan("refresh", 0, 30) == []
    # Once a day: what has gone (from the job or from the clock) does not go again.
    gone = {"sent": {"brief6": "2026-12-31", "brief7": "2026-12-31", "evening": "2026-12-30"}}
    assert plan("refresh", 9, 0, gone) == ["brief8"]
    assert plan("refresh", 18, 0, gone) == ["evening"]
    assert plan("refresh", 18, 0, {"sent": {"evening": "2026-12-31"}}) == []
    # A stale mark (the function died yesterday) counts as not running.
    assert plan("refresh", 18, 0, {"seen": india(18, 0) - timedelta(hours=20), "sent": {}}) == ["evening"]
    # The old fetch-nothing modes send only their own hour, in the morning.
    assert plan("brief7", 7, 5) == ["brief7"] and plan("brief8", 13, 42) == [] and plan("brief7", 18, 0) == []

    # 8. By hand (Actions → Run workflow): the mode's push, at any hour, even
    #    while the clock runs.
    for hh in (3, 14, 23):
        t = india(hh)
        live = {"seen": t}
        assert c.job_plan("morning", t, live, by_hand=True)[1] == [("brief6", "brief", 6)]
        assert c.job_plan("brief7", t, live, by_hand=True)[1] == [("brief7", "brief", 7)]
        assert c.job_plan("brief8", t, None, by_hand=True)[1] == [("brief8", "brief", 8)]
        assert c.job_plan("evening", t, live, by_hand=True)[1] == [("evening", "prices", None)]
        assert c.job_plan("refresh", t, None, by_hand=True)[1] == []

    # 9. mark() and read(): the job's own sends are remembered beside the
    #    clock's, and the clock then leaves them alone.
    db = DB()
    assert c.read(db) is None
    c.mark(db, ["brief6", "brief7", "brief8"], "2026-12-31", india(8, 30))
    assert c.read(db)["sent"] == {"brief6": "2026-12-31", "brief7": "2026-12-31", "brief8": "2026-12-31"}
    c.mark(db, ["evening"], "2026-12-31", india(18, 2))
    assert sorted(c.read(db)["sent"]) == ["brief6", "brief7", "brief8", "evening"]
    assert not c.alive(c.read(db), india(18, 5))                   # the job's mark is not the clock's
    out = []
    assert c.run(db, india(19, 30), lambda topic, data: out.append(topic)) == "" and out == []
    assert c.alive(c.read(db), india(19, 31)) and c.read(db)["sent"]["evening"] == "2026-12-31"

    # 10. The clock's states are the daily job's states, as the app names them.
    try:
        import firebase_admin  # noqa: F401
        import requests  # noqa: F401
    except ImportError:
        for name in ('requests',):
            sys.modules.setdefault(name, types.ModuleType(name))
        fa = types.ModuleType('firebase_admin')
        for sub in ('credentials', 'firestore', 'messaging'):
            mod = types.ModuleType('firebase_admin.' + sub)
            setattr(fa, sub, mod)
            sys.modules['firebase_admin.' + sub] = mod
        sys.modules['firebase_admin'] = fa
    try:
        import daily_prices as job
    except ImportError as e:  # a library of the job's that is not here
        print(f"(states not compared with daily_prices: {e})")
    else:
        assert tuple(sorted(job.slug(s) for s in job.ALL_STATES)) == tuple(sorted(c.STATES)), "clock_core.STATES ≠ daily_prices.ALL_STATES"
        assert job.clock_core is c
        assert c.topic(job.slug("NCT of Delhi"), "brief", 7) == "brief_nct_of_delhi_7"
        assert c.topic(job.slug("Jammu and Kashmir"), "prices") == "prices_jammu_and_kashmir"

    print("clock ok: on time from Google Cloud; the job is the spare, never at night")


if __name__ == "__main__":
    main()
