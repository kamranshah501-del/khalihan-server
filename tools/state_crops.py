"""Which crops each state's mandis trade most (12 Dec 2026, owner: open the
states one by one, each state's own crops first — "Telangana, Andhra: chawal").

Reads only: prices/{state}/days for the last 30 days (the state-level copy the
price job keeps for every state, open or not) and prints, per state, the
crops by mandi-days (each day, how many mandis reported the crop), the
number of days with prices, and the most mandis seen in one day. Public
prices only; nothing is written.

Usage (Actions → "State crops" → Run workflow):
  python tools/state_crops.py [State, State, ...]
"""
import json
import os
import sys
from collections import defaultdict
from datetime import datetime, timedelta, timezone

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))

import firebase_admin  # noqa: E402
from firebase_admin import credentials, firestore  # noqa: E402

import crops  # noqa: E402

STATES = [
    "Rajasthan", "Gujarat", "Karnataka", "Telangana", "Uttar Pradesh", "Haryana",
    "Punjab", "Andhra Pradesh", "Tamil Nadu", "Bihar", "Chhattisgarh", "West Bengal",
    "Odisha", "Himachal Pradesh", "Uttarakhand", "Kerala", "Jharkhand", "Assam",
    "Jammu and Kashmir", "Tripura", "Goa", "NCT of Delhi", "Madhya Pradesh", "Maharashtra",
]
DAYS = 30
TOP = 15


def slug(text):
    out = []
    for ch in text.strip().lower():
        out.append(ch if ch.isalnum() else "_")
    return "_".join(part for part in "".join(out).split("_") if part)


def main():
    firebase_admin.initialize_app(credentials.Certificate(json.loads(os.environ["FIREBASE_SERVICE_ACCOUNT"])))
    db = firestore.client()
    states = [s.strip() for s in " ".join(sys.argv[1:]).split(",") if s.strip()] or STATES
    since = (datetime.now(timezone.utc) - timedelta(days=DAYS - 1)).strftime("%Y-%m-%d")
    summary = {}
    for state in states:
        seen = defaultdict(dict)  # crop -> {day: mandis}
        days = set()
        most_mandis = 0
        for doc in db.collection("prices").document(slug(state)).collection("days").where("d", ">=", since).stream():
            data = doc.to_dict() or {}
            day = data.get("d") or doc.id
            items = data.get("c") or []
            if items:
                days.add(day)
            for item in items:
                name = crops.canon(item.get("n"))
                if not name:
                    continue
                k = int(item.get("k") or 1)
                most_mandis = max(most_mandis, k)
                seen[name][day] = max(seen[name].get(day, 0), k)
        ranked = sorted(((n, len(d), sum(d.values())) for n, d in seen.items()), key=lambda r: (-r[2], -r[1], r[0]))
        summary[state] = {"days": len(days), "crops": len(ranked), "top": [[n, d, m] for n, d, m in ranked[:TOP]]}
        print(f"\n== {state}: {len(days)} days with prices, {len(ranked)} crops")
        for n, d, m in ranked[:TOP]:
            print(f"   {n:<34} days {d:>2}  mandi-days {m:>5}")
    print("\nJSON " + json.dumps(summary, ensure_ascii=False))


if __name__ == "__main__":
    main()
