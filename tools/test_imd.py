"""IMD warnings (functions/alerts/imd_core.py): what reaches a farmer's phone.

Real IMD rows of 19 Nov 2026 (a quiet day in Maharashtra; cyclone Akvan in
Andhra, Odisha and Bengal) plus the same rows with one value changed — the
hail day that the forecast models missed, written the way IMD writes it.
Run: python tools/test_imd.py
"""
import copy
import json
import os
import sys
from datetime import datetime

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "functions", "alerts"))
import imd_core as m  # noqa: E402

FIX = os.path.join(HERE, "fixtures", "imd")


def load(name):
    with open(os.path.join(FIX, name), encoding="utf-8") as f:
        return json.load(f)


NC = load("2026-11-19_nowcast_mh.json")
FD = load("2026-11-19_fiveday_mh.json")
OTHER = load("2026-11-19_fiveday_other_states.json")


def at(hhmm, day="2026-11-19"):
    return datetime.fromisoformat(f"{day}T{hhmm}:00+05:30")


def row(rows, district):
    return next(r for r in rows if r["properties"]["District"] == district)


def kinds(items, district):
    return sorted({(it["k"], it["l"], it["day"], it["s"]) for it in items if it["d"] == district})


passed = 0


def check(name, got, want):
    global passed
    if got != want:
        raise SystemExit(f"FAIL {name}\n  got:  {got}\n  want: {want}")
    passed += 1
    print(f"ok  {name}")


# 1. The real day: nothing in Maharashtra, nothing sent.
check("19 Nov 2026 as IMD issued it: no warning in Maharashtra", m.plan(NC, FD, at("16:30")), [])

# 2. The 5-day bulletin puts hail on Pune tomorrow (orange), as on 29 Mar 2026
#    for Madhya Maharashtra.
fd = copy.deepcopy(FD)
p = row(fd, "PUNE")["properties"]
p["Day_2"], p["Day2_Color"] = "4,5", 2
check("5-day: Pune tomorrow 4,5 orange → hail and storm, tomorrow",
      kinds(m.plan(NC, fd, at("16:30")), "pune"),
      [("hail", "o", "2026-11-20", "5d"), ("storm", "o", "2026-11-20", "5d")])

# 3. Hail at yellow is still hail; a yellow thunderstorm alone is not sent.
p["Day_2"], p["Day2_Color"] = "4,5", 3
check("5-day: hail at yellow still goes", kinds(m.plan(NC, fd, at("16:30")), "pune"),
      [("hail", "y", "2026-11-20", "5d")])
p["Day_2"], p["Day2_Color"] = "4", 3
check("5-day: yellow thunderstorm alone stays quiet", m.plan(NC, fd, at("16:30")), [])

# 4. Nowcast: thunderstorm with hail over Nashik, 16:00–19:00, red.
nc = copy.deepcopy(NC)
q = row(nc, "NASHIK")["properties"]
q.update({"cat1": 0, "cat9": 9, "cat17": 17, "Color": 4, "toi": "1600", "vupto": "1900"})
check("nowcast: Nashik hail now → hail (red) and storm, until 19:00",
      [(it["k"], it["l"], it["u"]) for it in m.plan(nc, FD, at("16:30")) if it["d"] == "nashik"],
      [("hail", "r", "19:00"), ("storm", "r", "19:00")])
check("nowcast: after 19:00 it is over", m.plan(nc, FD, at("19:30")), [])
check("nowcast: yesterday's nowcast is no warning", m.plan(nc, FD, at("16:30", "2026-11-20")), [])

# 5. Old bulletins and other states stay out.
fd = copy.deepcopy(FD)
p = row(fd, "JALGAON")["properties"]
p["Day_1"], p["Day1_Color"], p["Date"] = "5", 2, "2026-11-15"
check("5-day: a bulletin 4 days old is ignored", m.plan(NC, fd, at("16:30")), [])
fd = copy.deepcopy(FD)
bihar = row(fd, "AURANGABAD")
bihar["properties"]["Day_1"], bihar["properties"]["Day1_Color"] = "5", 1
check("5-day: Bihar's Aurangabad (outside Maharashtra) is ignored", m.plan(NC, fd, at("16:30")), [])
mh = row(fd, "AURANGABAAD")["properties"]
mh["Day_1"], mh["Day1_Color"] = "5", 1
check("5-day: Maharashtra's Aurangabad (IMD: AURANGABAAD) → aurangabad",
      kinds(m.plan(NC, fd, at("16:30")), "aurangabad"), [("hail", "r", "2026-11-19", "5d")])

# 6. Mumbai City and Mumbai Suburban are one district in the app.
fd = copy.deepcopy(FD)
for d, c in (("MUMBAI CITY", 2), ("MUMBAI SUBURBAN", 1)):
    row(fd, d)["properties"].update({"Day_1": "2,4,8", "Day1_Color": c})
check("Mumbai City + Suburban → one mumbai row each kind, the stronger colour",
      kinds(m.plan(NC, fd, at("16:30")), "mumbai"),
      [("rain", "r", "2026-11-19", "5d"), ("storm", "r", "2026-11-19", "5d"), ("wind", "r", "2026-11-19", "5d")])

# 7. IMD's real codes today elsewhere (cyclone Akvan, "16,4,8" orange).
check("real 19 Nov rows elsewhere: very heavy rain + thunderstorm + wind, orange",
      [m.fiveday_kinds(r["properties"]["Day_1"], r["properties"]["Day1_Color"]) for r in OTHER],
      [["storm", "rain", "wind"]] * len(OTHER))
check("heat wave, ground frost, cold wave (a kind since 22 Dec 2026)",
      (m.fiveday_kinds("9", 3), m.fiveday_kinds("14", 3), m.fiveday_kinds("12", 2)),
      (["heat"], ["frost"], ["cold"]))


# 8. The pass: sends once, then stays quiet; memory forgets after 3 days.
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

    def set(self, v):
        self.store["v"] = v


class DB:
    def __init__(self):
        self.docs = {}
        self.reads = []

    @property
    def mem(self):  # Maharashtra's memory, watcher/imd_warnings
        return self.docs.setdefault("imd_warnings", {})

    def collection(self, _):
        db = self

        class Col:
            def document(self, doc_id):
                db.reads.append(doc_id)
                return Doc(db.docs.setdefault(doc_id, {}))
        return Col()


db, out = DB(), []
fd = copy.deepcopy(FD)
row(fd, "PUNE")["properties"].update({"Day_2": "4,5", "Day2_Color": 2})
line1 = m.run(db, at("16:30"), send=lambda t, d: out.append((t, d)), fetched=(NC, fd))
line2 = m.run(db, at("16:40"), send=lambda t, d: out.append((t, d)), fetched=(NC, fd))
check("pass: first sends 2 new to wx_maharashtra, second sends nothing",
      (len(out), out[0][0], json.loads(out[0][1]["w"]), "2 new" in line1, "0 new" in line2),
      (1, "wx_maharashtra", [["pune", "hail", "o", "2026-11-20", "5d", ""], ["pune", "storm", "o", "2026-11-20", "5d", ""]], True, True))
m.run(db, at("16:30", "2026-11-24"), send=lambda t, d: out.append((t, d)), fetched=(NC, FD))
check("pass: memory keeps 3 days only", db.mem["v"]["sent"], {})

# 9. The test push fits in one FCM message (4 KB of data).
data = m.payload(m.fake(at("16:30")), test=True)
check("test push: hail in all 35 app districts, under 4 KB",
      (len(json.loads(data["w"])), len(json.dumps(data)) < 4000, data["test"]), (35, True, "1"))


# ── Every open state (owner, 21 Dec 2026) ────────────────────────────────
# Real rows of 21 Dec 2026, 57 districts of 16 states: a western disturbance
# over Kashmir (nowcast 07:00–10:00, orange: moderate thunderstorm, rain and
# snow), fog and cold day across the north (no kind in the app: not sent).
sys.path.insert(0, HERE)
import make_imd_places as places  # noqa: E402  (the phone's matcher, copied from the app)

NCI = load("2026-12-21_nowcast_india.json")
FDI = load("2026-12-21_fiveday_india.json")


def at21(hhmm):
    return at(hhmm, "2026-12-21")


def rowin(rows, state, district):
    return next(r for r in rows if r["properties"]["District"] == district and r["properties"].get("State", state) == state)


def sent_rows(items, state):
    return [r for data in m.payloads(items, state) for r in json.loads(data["w"])]


# 10. The table.
APP_STATES = ["Andhra Pradesh", "Assam", "Bihar", "Goa", "Gujarat", "Haryana", "Himachal Pradesh",
              "Jammu and Kashmir", "Karnataka", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
              "Nagaland", "NCT of Delhi", "Odisha", "Punjab", "Rajasthan", "Tamil Nadu", "Telangana",
              "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"]
check("table: the 24 open states, under the app's own topic names",
      sorted(m.STATES), sorted(places.topic_slug(x) for x in APP_STATES))
bad = [(st, name) for st, s in m.STATES.items() for name, keys in s["d"].items()
       if not keys or any(not isinstance(k, str) or not k.strip() for k in keys) or name != name.strip().upper()]
check("table: every IMD district has at least one name of ours", bad, [])
bad = [(st, a[0]) for st, s in m.STATES.items() for a in s["d"].values() for b in s["d"].values()
       if a[0] == b[0] and a != b]
check("table: one district, one list of names", bad, [])
check("table: Maharashtra as it was (35 districts, its box)",
      (len(m._KEYS["maharashtra"]), m.STATES["maharashtra"]["box"], m.STATES["maharashtra"]["d"]["AURANGABAAD"]),
      (35, (15.5, 22.2, 72.5, 81.0), ["aurangabad"]))

# 11. The real morning.
check("21 Dec 2026, 09:00: Kashmir's nowcast (orange: moderate thunderstorm, rain and snow) → snow and storm until 10:00, in the valley's districts",
      {st: sorted({(it["d"], it["k"], it["l"], it["u"]) for it in items}) for st, items in m.plan_all(NCI, FDI, at21("09:00")).items()},
      {"jammu_and_kashmir": [(d, k, "o", "10:00") for d in
                             ["Anantnag", "Baramulla", "Budgam", "Kulgam", "Kupwara", "Shopian", "Srinagar"]
                             for k in ("snow", "storm")]})
check("21 Dec 2026, 10:37: it is over — nothing in any state (yellow fog and cold day are not sent)",
      m.plan_all(NCI, FDI, at21("10:37")), {})
check("the old call still means Maharashtra", m.plan(NCI, FDI, at21("09:00")), [])

# 12. Other states, written the way IMD writes them.
fd = copy.deepcopy(FDI)
rowin(fd, "", "BATHINDA")["properties"].update({"Date": "2026-12-21", "Day_1": "14", "Day1_Color": 3})
rowin(fd, "", "SANGRUR")["properties"].update({"Date": "2026-12-21", "Day_2": "5", "Day2_Color": 2})
got = m.plan_all(NCI, fd, at21("10:37"))
check("Punjab: ground frost in Bathinda today, hail in Sangrur tomorrow",
      [(it["d"], it["k"], it["l"], it["day"]) for it in got.get("punjab", [])],
      [("Bathinda", "frost", "y", "2026-12-21"), ("Sangrur", "hail", "o", "2026-12-22")])
check("Punjab: Bathinda also goes as the price rows' Bhatinda; Malerkotla (2021) rides with Sangrur",
      [r[0] for r in sent_rows(got["punjab"], "punjab")], ["Bathinda", "Bhatinda", "Sangrur", "Malerkotla"])

fd = copy.deepcopy(FDI)
delhi = [r for r in fd if m._fiveday_place(r)[0] == "nct_of_delhi"]
for i, r in enumerate(delhi):
    r["properties"].update({"Date": "2026-12-21", "Day_1": "4,8", "Day1_Color": 1 if i == 3 else 2})
check("Delhi: IMD's eleven districts are the app's one, at the strongest colour",
      (len(delhi), [(it["d"], it["k"], it["l"]) for it in m.plan(NCI, fd, at21("10:37"), "nct_of_delhi")]),
      (11, [("Delhi", "storm", "r"), ("Delhi", "wind", "r")]))

fd = copy.deepcopy(FDI)
for d in ("KANPUR", "PRATAPGARH-UP", "PRATAPGARH-RJ", "BILAASPUR", "BILASPUR", "AURANGABAD", "CHANDIGARH", "IDUKKI", "DIU"):
    rowin(fd, "", d)["properties"].update({"Date": "2026-12-21", "Day_1": "5", "Day1_Color": 1})
got = m.plan_all(NCI, fd, at21("10:37"))
check("same names, different states: each to its own; Chhattisgarh, Kerala, Chandigarh and Diu are not open",
      {st: [it["d"] for it in items] for st, items in got.items()},
      {"uttar_pradesh": ["Kanpur Nagar", "Pratapgarh"], "rajasthan": ["Pratapgarh"],
       "himachal_pradesh": ["Bilaspur"], "bihar": ["Aurangabad"]})

nc = copy.deepcopy(NCI)
for st, d in (("MADHYA PRADESH", "HOSHANGABAD"), ("MADHYA PRADESH", "SATNA"), ("ODISHA", "KHORDHA"),
              ("ASSAM", "KAMRUP"), ("ASSAM", "KAMRUP RURAL"), ("TELANGANA", "M. MALKAJGIRI"),
              ("HARYANA", "CHANDIGARH"), ("KERALA", "IDUKKI"), ("GUJARAT", "DIU")):
    rowin(nc, st, d)["properties"].update({"cat1": 0, "cat17": 17, "Color": 4, "toi": "1000", "vupto": "1300"})
got = m.plan_all(nc, FDI, at21("10:37"))
check("nowcast hail elsewhere: renamed and new districts find their own (IMD's KAMRUP is the city, KAMRUP RURAL the district)",
      {st: [r[0] for r in sent_rows([it for it in items if it["k"] == "hail"], st)] for st, items in got.items()},
      {"madhya_pradesh": ["Narmadapuram", "Hoshangabad", "Satna", "Maihar"], "odisha": ["Khurda", "Khordha"],
       "assam": ["Kamrup", "Kamrup Metropolitan"], "telangana": ["Medchal Malkajgiri", "M. Malkajgiri"]})

# 13. A phone finds its own district — with the app's matcher — when the
#     whole state is under warning (the hardest push to read).
wrong, lost = [], []
for st, s in m.STATES.items():
    whole = [{"d": d, "k": "hail", "l": "o", "day": "2026-12-21", "s": "5d", "u": ""} for d in m._KEYS[st]]
    names = [r[0] for r in sent_rows(whole, st)]
    for d, keys in m._KEYS[st].items():
        for held in keys:
            hit = places.phone_pick(held, names)
            if hit not in keys:
                wrong.append((st, held, hit))
    if st in ("maharashtra", "madhya_pradesh"):
        ours = [x.capitalize() for x in m._KEYS[st]] if st == "maharashtra" else list(places.MP.values())
    else:
        ours = list(places.read_pack(st.replace("_", " "))[0].values())
    lost += [(st, x) for x in ours if places.phone_pick(x, names) is None]
check("phones: every name a district is sent under leads to that district", wrong, [])
check("phones: every district of the app, in every open state, gets its warnings", lost, [])
price = json.load(open(os.path.join(FIX, "price_districts.json"), encoding="utf-8"))
lost = []
for state, held in price.items():
    st = places.topic_slug(state)
    if st == "maharashtra":
        continue  # as it has been since 19 Nov 2026
    whole = [{"d": d, "k": "hail", "l": "o", "day": "2026-12-21", "s": "5d", "u": ""} for d in m._KEYS[st]]
    names = [r[0] for r in sent_rows(whole, st)]
    lost += [(state, x) for x in held if places.phone_pick(x, names) is None]
check("phones: a district picked from the price list (every spelling the rows have used) is found", lost, [])

# 14. A whole large state fits: messages under the limit, no district cut.
up = [{"d": d, "k": k, "l": "o", "day": day, "s": "5d", "u": ""}
      for d in m._KEYS["uttar_pradesh"] for k in ("storm", "rain") for day in ("2026-12-21", "2026-12-22")]
msgs = m.payloads(up, "uttar_pradesh")
owner = {name: d for d, keys in m._KEYS["uttar_pradesh"].items() for name in keys}
where = {}
for i, data in enumerate(msgs):
    for r in json.loads(data["w"]):
        where.setdefault(owner[r[0]], set()).add(i)
check("Uttar Pradesh, all 75 districts, 2 kinds, 2 days: several pushes, each under 4 KB, no district split",
      (len(msgs) > 1, max(len(json.dumps(d)) for d in msgs) < 4000, len(where), [d for d, i in where.items() if len(i) > 1],
       {d["state"] for d in msgs}),
      (True, True, 75, [], {"uttar_pradesh"}))

# 15. The pass across states: each state its own topic and memory; a topic
#     that fails is sent again next time and does not stop the others.
db, out = DB(), []
fd = copy.deepcopy(FDI)
rowin(fd, "", "BATHINDA")["properties"].update({"Date": "2026-12-21", "Day_1": "14", "Day1_Color": 3})
line1 = m.run(db, at21("09:00"), send=lambda t, d: out.append((t, d)), fetched=(NCI, fd))
line2 = m.run(db, at21("09:10"), send=lambda t, d: out.append((t, d)), fetched=(NCI, fd))
check("pass: Kashmir's snow and storms and Bathinda's frost go once, each to its own topic",
      (sorted(t for t, _ in out), "15 new" in line1, "in 2 states" in line1, "0 new" in line2,
       sorted(db.docs["imd_punjab"]["v"]["sent"]), db.docs["imd_warnings"]["v"]["states"]),
      (["wx_jammu_and_kashmir", "wx_punjab"], True, True, True, ["Bathinda|frost|2026-12-21|5d"],
       {"jammu_and_kashmir": [14, 0], "punjab": [1, 0]}))
check("pass: a quiet state's memory is not read",
      sorted(set(db.reads)), ["imd_jammu_and_kashmir", "imd_punjab", "imd_warnings"])

db, out = DB(), []


def flaky(topic, data):
    if topic == "wx_jammu_and_kashmir" and not db.docs.get("ok"):
        raise RuntimeError("FCM down for this topic")
    out.append(topic)


line1 = m.run(db, at21("09:00"), send=flaky, fetched=(NCI, fd))
db.docs["ok"] = True
line2 = m.run(db, at21("09:10"), send=flaky, fetched=(NCI, fd))
check("pass: Kashmir's topic fails → Punjab still goes; Kashmir goes on the next pass",
      (out, "NOT SENT jammu_and_kashmir" in line1, "NOT SENT" in line2),
      (["wx_punjab", "wx_jammu_and_kashmir"], True, False))


# ── 16. The north's winter warnings, and dust storms (owner, 22 Dec 2026) ──
# IMD's own code list, read from its two pages on 22 Dec 2026: 3 heavy snow,
# 6 dust storm, 7 dust raising winds, 12 cold wave, 13 cold day, 15 fog;
# nowcast cat8 / cat13 moderate / heavy snow, cat10 / cat18 moderate / severe
# dust storm.
check("5-day: heavy snow, dust storm and cold wave at any warning colour; fog only orange or red",
      [m.fiveday_kinds(c, col) for c, col in (("3", 3), ("6", 2), ("12", 3), ("15", 3), ("15", 2), ("15", 1), ("12,15", 2))],
      [["snow"], ["dust"], ["cold"], [], ["fog"], ["fog"], ["cold", "fog"]])
check("5-day: green is no warning; cold day, dust raising winds, hot day and warm night have no kind",
      [m.fiveday_kinds(c, col) for c, col in (("3", 4), ("12", 4), ("13", 1), ("7", 1), ("10", 1), ("11", 2))],
      [[], [], [], [], [], []])


def nrow(color, *cats):
    return {"Color": color, **{f"cat{i}": (i if i in cats else None) for i in range(1, 20)}}


check("nowcast: heavy snow always, moderate snow at orange; severe dust storm always, moderate at orange",
      [m.nowcast_kinds(nrow(2, 13)), m.nowcast_kinds(nrow(2, 8)), m.nowcast_kinds(nrow(3, 8)),
       m.nowcast_kinds(nrow(2, 18)), m.nowcast_kinds(nrow(2, 10)), m.nowcast_kinds(nrow(3, 10)), m.nowcast_kinds(nrow(4, 3, 5))],
      [["snow"], [], ["snow"], ["dust"], [], ["dust"], []])

fd = copy.deepcopy(FDI)
rowin(fd, "", "KARNAL")["properties"].update({"Date": "2026-12-21", "Day_1": "15,12", "Day1_Color": 2, "Day_2": "15", "Day2_Color": 3})
rowin(fd, "", "LUDHIANA")["properties"].update({"Date": "2026-12-21", "Day_1": "15", "Day1_Color": 3, "Day_2": "12", "Day2_Color": 3})
kashmir = next(r for r in fd if m._fiveday_place(r)[0] == "jammu_and_kashmir")
kashmir["properties"].update({"Date": "2026-12-21", "Day_1": "3", "Day1_Color": 2})
got = m.plan_all(NCI, fd, at21("10:37"))
check("a winter morning: Karnal cold wave and dense fog today, Ludhiana cold wave tomorrow (its yellow fog is not sent), heavy snow in Kashmir",
      {st: [(it["d"], it["k"], it["l"], it["day"]) for it in items] for st, items in got.items()},
      {"haryana": [("Karnal", "cold", "o", "2026-12-21"), ("Karnal", "fog", "o", "2026-12-21")],
       "punjab": [("Ludhiana", "cold", "y", "2026-12-22")],
       "jammu_and_kashmir": [(m._fiveday_place(kashmir)[1][0], "snow", "o", "2026-12-21")]})

print(f"\n{passed} checks passed")
