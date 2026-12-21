"""Which IMD district is which of the app's districts — every open state
(owner, 21 Dec 2026: IMD's warnings in every state, as in Maharashtra).

Writes functions/alerts/imd_places.py, the table imd_core.py reads.

  python tools/make_imd_places.py                 reads IMD's two layers now
  python tools/make_imd_places.py NC.json FD.json the same from saved answers
                                             (features with District, State
                                             and bbox)

What it puts together:
  IMD's districts       the two layers of functions/alerts/imd_core.py. They
                        share one set of 764 shapes (same boxes), so the
                        5-day layer, which names no state, gets its state
                        from the nowcast layer's row with the same box.
  The app's districts   site/public/packs/v1/<state>.txt (H/N/B lines) for
                        the 22 states with a place pack; Madhya Pradesh's
                        from the app (assets/places/villages_mp.txt, D
                        lines — copied below); Maharashtra's as imd_core.py
                        has had them since 19 Nov 2026.
  What a phone may hold tools/fixtures/imd/price_districts.json — every
                        district name the price rows have used (Actions →
                        "State mandis", 14 Dec 2026, plus the feed of
                        21 Dec): a farmer who picks his district on Home
                        picks one of these; GPS gives the official name.

A phone finds its district in a push with the app's own matcher
(lib/data/states.dart matchDistrict, lib/services/weather_warning.dart
pickImd — copied here as phone_pick). So each IMD district carries every
spelling a phone may hold that the matcher would not find by itself:
"Bathinda" also goes as "Bhatinda", "Khurda" as "Khordha". A district the
pack has and IMD's map has not yet (Malerkotla, 2021) rides with the
district it was part of.

It stops when an IMD district of an open state is left unplaced, or a
district of the app gets no IMD district: read the lists it prints, then
add to BY_HAND, PARENT or SKIP.
"""
import json
import os
import re
import sys
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
PACKS = os.path.join(ROOT, "site", "public", "packs", "v1")
OUT = os.path.join(ROOT, "functions", "alerts", "imd_places.py")
PRICE = os.path.join(HERE, "fixtures", "imd", "price_districts.json")

# The app's state (its topic is wx_<slug>) → IMD's State in the nowcast layer.
OPEN = {
    "Andhra Pradesh": "ANDHRA PRADESH", "Assam": "ASSAM", "Bihar": "BIHAR", "Goa": "GOA",
    "Gujarat": "GUJARAT", "Haryana": "HARYANA", "Himachal Pradesh": "HIMACHAL PRADESH",
    "Jammu and Kashmir": "JAMMU AND KASHMIR", "Karnataka": "KARNATAKA",
    "Madhya Pradesh": "MADHYA PRADESH", "Maharashtra": "MAHARASHTRA", "Manipur": "MANIPUR",
    "Meghalaya": "MEGHALAYA", "Nagaland": "NAGALAND", "NCT of Delhi": "DELHI", "Odisha": "ODISHA",
    "Punjab": "PUNJAB", "Rajasthan": "RAJASTHAN", "Tamil Nadu": "TAMILNADU", "Telangana": "TELANGANA",
    "Tripura": "TRIPURA", "Uttar Pradesh": "UTTAR PRADESH", "Uttarakhand": "UTTRAKHAND",
    "West Bengal": "WEST BENGAL",
}

# Maharashtra, as imd_core.py had it (IMD's spelling → the app's district
# key in assets/places/villages_mh.txt). AURANGABAD is Bihar's on IMD's map;
# it stays here for the day IMD corrects AURANGABAAD — the state's box keeps
# Bihar's out.
MH = {
    "AHMEDNAGAR": "ahmednagar", "AKOLA": "akola", "AMRAVATI": "amravati",
    "AURANGABAAD": "aurangabad", "AURANGABAD": "aurangabad", "BEED": "beed",
    "BHANDARA": "bhandara", "BULDHANA": "buldhana", "CHANDRAPUR": "chandrapur",
    "DHULE": "dhule", "GADCHIROLI": "gadchiroli", "GONDIA": "gondia",
    "HINGOLI": "hingoli", "JALGAON": "jalgaon", "JALNA": "jalna",
    "KOLHAPUR": "kolhapur", "LATUR": "latur", "MUMBAI CITY": "mumbai",
    "MUMBAI SUBURBAN": "mumbai", "NAGPUR": "nagpur", "NANDED": "nanded",
    "NANDURBAR": "nandurbar", "NASHIK": "nashik", "OSMANABAD": "osmanabad",
    "PALGHAR": "palghar", "PARBHANI": "parbhani", "PUNE": "pune",
    "RAIGAD": "raigad", "RATNAGIRI": "ratnagiri", "SANGLI": "sangli",
    "SATARA": "satara", "SINDHUDURG": "sindhudurg", "SOLAPUR": "solapur",
    "THANE": "thane", "WARDHA": "wardha", "WASHIM": "washim",
    "YAVATMAL": "yavatmal",
}
MH_BOX = (15.5, 22.2, 72.5, 81.0)  # lat min, lat max, lon min, lon max

# Madhya Pradesh's districts in the app (key|name; app repo,
# assets/places/villages_mp.txt, 21 Dec 2026).
MP = dict(x.split("|") for x in (
    "agarmalwa|Agar Malwa;alirajpur|Alirajpur;anupur|Anuppur;ashoknagar|Ashoknagar;balaghat|Balaghat;"
    "badwani|Barwani;betul|Betul;bhind|Bhind;bhopal|Bhopal;burhanpur|Burhanpur;chhatarpur|Chhatarpur;"
    "chhindwara|Chhindwara;damoh|Damoh;datia|Datia;dewas|Dewas;dhar|Dhar;dindori|Dindori;guna|Guna;"
    "gwalior|Gwalior;harda|Harda;indore|Indore;jabalpur|Jabalpur;jhabua|Jhabua;katni|Katni;"
    "khandwa|Khandwa;khargone|Khargone;maihar|Maihar;mandla|Mandla;mandsaur|Mandsaur;mauganj|Mauganj;"
    "morena|Morena;narmadapuram|Narmadapuram;narsinghpur|Narsinghpur;neemuch|Neemuch;niwadi|Niwari;"
    "pandhurna|Pandhurna;panna|Panna;raisen|Raisen;rajgarh|Rajgarh;ratlam|Ratlam;rewa|Rewa;sagar|Sagar;"
    "satna|Satna;sehore|Sehore;seoni|Seoni;shehdol|Shahdol;shajapur|Shajapur;sheopur|Sheopur;"
    "shivpuri|Shivpuri;sidhi|Sidhi;singrauli|Singrauli;tikamgarh|Tikamgarh;ujjain|Ujjain;umariya|Umaria;"
    "vidisha|Vidisha"
).split(";"))

# IMD districts the names alone don't place (IMD state, IMD name) → our key.
BY_HAND = {
    # IMD's KAMRUP is the small box around Guwahati (91.55–92.18 E).
    ("ASSAM", "KAMRUP"): "kamrupmetropolitan",
    ("ASSAM", "KAMRUP RURAL"): "kamrup",
    ("TELANGANA", "M. MALKAJGIRI"): "medchalmalkajgiri",
    ("MADHYA PRADESH", "HOSHANGABAD"): "narmadapuram",
    ("MADHYA PRADESH", "SHEOPUR KALAN"): "sheopur",
}
# Delhi is one district in the app; IMD has eleven.
ONE = {"NCT of Delhi": "delhi"}

# Districts of ours that IMD's map does not have yet → the IMD district they
# were part of (their farmers get that district's warnings).
PARENT = {
    "Punjab": {"malerkotla": "SANGRUR"},  # 2021, from Sangrur
    "Meghalaya": {"easternwestkhasihills": "WEST KHASI HILLS"},  # 2021
    "Nagaland": {"chumoukedima": "DIMAPUR", "noklak": "TUENSANG", "tseminyu": "KOHIMA"},  # 2021–22
    "Madhya Pradesh": {"maihar": "SATNA", "mauganj": "REWA", "pandhurna": "CHHINDWARA"},  # 2023
}

# On IMD's map under a state of ours, but not that state's (Union Territory
# districts and the other side of the Line of Control).
SKIP = {
    ("ANDHRA PRADESH", "YANAM"), ("GUJARAT", "DIU"), ("GUJARAT", "DAMAN"),
    ("GUJARAT", "DADAR & NAGAR HAVELI"), ("HARYANA", "CHANDIGARH"),
    ("JAMMU AND KASHMIR", "MIRPUR"), ("JAMMU AND KASHMIR", "MUZAFFARABAD"),
    ("TAMILNADU", "KARAIKAL"), ("TAMILNADU", "PUDUCHERRY"),
}

# Price-row district names the spelling alone doesn't place (state, name) → our key.
PRICE_BY_HAND = {
    ("West Bengal", "Medinipur(E)"): "purbamedinipur",
    ("West Bengal", "Medinipur(W)"): "paschimmedinipur",
}

# Official names GPS can give that neither the pack, the price rows nor IMD
# spell (state → our key → names).
ALSO = {
    "Punjab": {
        "mohali": ["Sahibzada Ajit Singh Nagar"],
        "nawanshahr": ["Shahid Bhagat Singh Nagar"],
    },
}

# ── The phone's matcher (app repo: lib/data/states.dart) ─────────────────
ALIASES = {
    "ahilyanagar": "ahmednagar", "ahmadnagar": "ahmednagar",
    "chhatrapati sambhajinagar": "aurangabad", "sambhajinagar": "aurangabad",
    "dharashiv": "osmanabad", "prayagraj": "allahabad", "ayodhya": "faizabad",
    "gurugram": "gurgaon", "nuh": "mewat", "bengaluru": "bangalore",
    "bengaluru urban": "bangalore", "bangalore urban": "bangalore",
    "bengaluru rural": "bangalore rural", "mysuru": "mysore", "belagavi": "belgaum",
    "kalaburagi": "gulbarga", "vijayapura": "bijapur", "shivamogga": "shimoga",
    "tumakuru": "tumkur", "ballari": "bellary", "chikkamagaluru": "chikmagalur",
    "dakshina kannada": "mangalore", "mangaluru": "mangalore", "vadodara": "baroda",
    "thoothukudi": "tuticorin", "tiruchirappalli": "trichy", "kozhikode": "calicut",
    "thiruvananthapuram": "trivandrum", "palakkad": "palghat", "kannur": "cannanore",
}


def norm(s):
    return re.sub(r"[^a-z]+", " ", s.lower().replace("&", " and ")).strip()


def clean(raw):
    raw = re.sub(r"\s+(district|zilla|zila)$", "", raw, flags=re.I)
    return re.sub(r"^(district)\s+", "", raw, flags=re.I).strip()


def canon(s):
    n = norm(clean(s))
    return ALIASES.get(n, n)


def match_district(wanted, available):
    w = canon(wanted)
    if not w:
        return None
    for d in available:
        if canon(d) == w:
            return d
    if len(w) >= 5:
        for d in available:
            c = canon(d)
            if c.startswith(w + " ") or w.startswith(c + " "):
                return d
    return None


def phone_pick(saved, keys):
    """The key a phone holding [saved] finds among a push's [keys]
    (weather_warning.dart pickImd): the whole name, then the part in
    brackets, then the part outside them."""
    inside = re.search(r"\(([^)]*)\)", saved)
    outside = re.sub(r"\([^)]*\)", "", saved).strip()
    for name in [saved] + ([inside.group(1)] if inside else []) + [outside]:
        hit = match_district(name, keys)
        if hit is not None:
            return hit
    return None


# ── Reading ──────────────────────────────────────────────────────────────
def slug(s):
    return re.sub(r"[^a-z0-9]+", "", s.lower())


def topic_slug(state):
    return re.sub(r"^_|_$", "", re.sub(r"[^a-z0-9]+", "_", state.strip().lower()))


def read_pack(state):
    """(names {key: name}, aliases {price-row slug: key}) from the pack's head."""
    names, alias = {}, {}
    with open(os.path.join(PACKS, topic_slug(state) + ".txt"), encoding="utf-8") as f:
        for line in f:
            kind = line[:2]
            if kind in ("D|", "T|"):
                break  # the village tree: the head is over
            a = line.rstrip("\n").split("|")
            if kind == "N|":
                names[a[1]] = a[2]
            elif kind == "B|":
                alias[a[1]] = a[2]
    return names, alias


def imd_title(name):
    """IMD's capitals as a name a phone could hold: "PRATAPGARH-UP" →
    "Pratapgarh", "LAHUL&SPITI" → "Lahul and Spiti"."""
    name = re.sub(r"[-_ ](UP|RJ|CG)$", "", name.strip())
    name = name.replace("&", " and ").replace("_", " ")
    return re.sub(r"\s+", " ", name).strip().title().replace(" And ", " and ")


def load_layers(argv):
    if len(argv) >= 2:
        return [json.load(open(p, encoding="utf-8"))["features"] for p in argv[:2]]
    sys.path.insert(0, os.path.join(ROOT, "functions", "alerts"))
    import imd_core
    base = {"service": "WFS", "version": "1.0.0", "request": "GetFeature", "outputFormat": "application/json"}
    nc = imd_core._get({**base, "typeName": "imd:NowcastWarningDistrict", "propertyName": "District,State"})
    fd = imd_core._get({**base, "typeName": "imd:district_warnings_india", "propertyName": "District"})
    return nc["features"], fd["features"]


def box_of(f):
    return tuple(round(x, 3) for x in f["bbox"])


def build(nowcast, fiveday):
    price = json.load(open(PRICE, encoding="utf-8"))
    by_box = {box_of(f): (f["properties"].get("District") or "").strip() for f in fiveday}
    by_state = defaultdict(list)  # IMD state → [(nowcast name, 5-day name, box)]
    for f in nowcast:
        p = f["properties"]
        name = (p.get("District") or "").strip()
        if name:
            by_state[p.get("State")].append((name, by_box.get(box_of(f), name) or name, box_of(f)))

    states, report, problems = {}, [], []
    for state, imd_state in OPEN.items():
        rows = by_state.get(imd_state) or []
        if state == "Maharashtra":
            missing = [n for n, _, _ in rows if n not in MH]
            if missing:
                problems.append(f"Maharashtra: IMD districts not in MH: {missing}")
            states[topic_slug(state)] = {"nc": imd_state, "box": list(MH_BOX),
                                         "d": {k: [v] for k, v in sorted(MH.items())}}
            report.append(f"{state}: {len(rows)} IMD districts, as before")
            continue

        if state == "Madhya Pradesh":
            names, alias = dict(MP), {}
        else:
            names, alias = read_pack(state)
        find = {k: k for k in names}
        find.update({slug(v): k for k, v in names.items()})
        for a, k in alias.items():
            find.setdefault(a, k)

        # 1. Each IMD district → our district.
        ours = {}  # IMD nowcast name → our key
        for name, _, _ in rows:
            if (imd_state, name) in SKIP:
                continue
            key = ONE.get(state) or BY_HAND.get((imd_state, name)) or find.get(slug(imd_title(name))) \
                or find.get(slug(name)) or _close(slug(imd_title(name)), find)
            if key is None:
                problems.append(f"{state}: IMD district {name!r} has no district of ours")
            else:
                ours[name] = key
        parent = PARENT.get(state, {})
        left = [k for k in names if k not in ours.values() and k not in parent]
        if left:
            problems.append(f"{state}: no IMD district for {[names[k] for k in left]}")
        for k, imd_name in parent.items():
            if imd_name not in ours:
                problems.append(f"{state}: PARENT {k} → {imd_name!r} is no IMD district here")

        # 2. What a phone in each of our districts may hold.
        held = defaultdict(list)  # our key → names, the pack's own first
        for k, v in names.items():
            held[k].append(v)
        for pd in price.get(state, []):
            tries = [pd, re.sub(r"\([^)]*\)", "", pd).strip()] + re.findall(r"\(([^)]*)\)", pd)
            key = ONE.get(state) or PRICE_BY_HAND.get((state, pd)) \
                or next((find[slug(x)] for x in tries if slug(x) in find), None) \
                or _close(slug(tries[1] or pd), find)
            if key is None:
                report.append(f"   {state}: price-row district {pd!r} is none of ours (left out)")
            elif pd not in held[key]:
                held[key].append(pd)
        # IMD's own spellings too (often the official name GPS gives:
        # "Khordha", "Kendujhar") — but not one that another district of
        # the state would answer to (IMD's "KAMRUP" is Kamrup Metropolitan,
        # its 5-day "KANPUR" is Kanpur Nagar).
        for name, five, _ in rows:
            if name in ours and state not in ONE:
                k = ours[name]
                others = [x for kk in names if kk != k for x in held[kk]]
                for x in dict.fromkeys([imd_title(name), imd_title(five)]):
                    if x not in held[k] and phone_pick(x, others) is None:
                        held[k].append(x)
        for k, extra in ALSO.get(state, {}).items():
            held[k] += [x for x in extra if x not in held[k]]

        # 3. The keys each district is sent under: its own name, then every
        #    held name the phone's matcher would not find among all keys.
        keys = {k: [names[k]] for k in names}
        for k in names:
            for h in held[k][1:]:
                everything = [x for kk in names for x in keys[kk]]
                hit = phone_pick(h, everything)
                if hit in keys[k]:
                    continue
                keys[k].append(h)
        owner = {x: k for k in names for x in keys[k]}
        everything = list(owner)
        for k in names:
            for h in held[k]:
                hit = phone_pick(h, everything)
                if hit is None or owner[hit] != k:
                    problems.append(f"{state}: a phone holding {h!r} ({names[k]}) would find {hit!r}")
                others = [x for x in everything if owner[x] != k]
                wrong = phone_pick(h, others)
                if wrong is not None:
                    report.append(f"   {state}: {h!r} ({names[k]}) also answers to {wrong!r} "
                                  f"({names[owner[wrong]]}) when its own district has no warning")

        # 4. The table: both layers' spellings → the keys.
        d = {}
        children = defaultdict(list)
        for k, imd_name in parent.items():
            children[imd_name].append(k)
        for name, five, _ in rows:
            if name not in ours:
                continue
            out = list(keys[ours[name]])
            for child in children.get(name, []):
                out += keys[child]
            d[name] = out
            if five != name:
                d[five] = out
        boxes = [b for n, _, b in rows if n in ours]
        box = [round(min(b[1] for b in boxes) - 0.1, 2), round(max(b[3] for b in boxes) + 0.1, 2),
               round(min(b[0] for b in boxes) - 0.1, 2), round(max(b[2] for b in boxes) + 0.1, 2)]
        states[topic_slug(state)] = {"nc": imd_state, "box": box, "d": dict(sorted(d.items()))}
        more = sum(len(v) - 1 for v in keys.values())
        report.append(f"{state}: {len(ours)} IMD districts → {len(names)} of ours, {more} extra spellings")
    return states, report, problems


def _close(s, find):
    import difflib
    c = difflib.get_close_matches(s, list(find), n=1, cutoff=0.8)
    return find[c[0]] if c else None


def write(states, when):
    lines = [
        '"""GENERATED by tools/make_imd_places.py — do not edit by hand.',
        "",
        f"IMD's district names (both layers' spellings, {when}) → the names a",
        "phone of that district may hold, per open state. The first name is the",
        "district's own; a warning goes out under every one of them.",
        "  nc   the state's name in IMD's nowcast layer",
        "  box  lat min, lat max, lon min, lon max — a 5-day row (no state name)",
        "       counts only inside it",
        '"""',
        "STATES = {",
    ]
    for slug_, s in states.items():
        lines.append(f"    {slug_!r}: {{")
        lines.append(f"        'nc': {s['nc']!r}, 'box': {tuple(s['box'])!r},")
        lines.append("        'd': {")
        for name, keys in s["d"].items():
            lines.append(f"            {name!r}: {keys!r},")
        lines.append("        },")
        lines.append("    },")
    lines.append("}")
    with open(OUT, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")


def main():
    from datetime import date
    nowcast, fiveday = load_layers(sys.argv[1:])
    states, report, problems = build(nowcast, fiveday)
    print("\n".join(report))
    if problems:
        print("\nNOT WRITTEN:\n  " + "\n  ".join(problems))
        raise SystemExit(1)
    write(states, date.today().strftime("%d %b %Y"))
    rows = sum(len(s["d"]) for s in states.values())
    print(f"\nWrote {os.path.relpath(OUT, ROOT)}: {len(states)} states, {rows} IMD names")


if __name__ == "__main__":
    main()
