"""Every state's districts and mandis as the price data writes them (14 Dec
2026, for the per-state place packs: each mandi placed on the map, each
district's prices matched to the farmer's own district).

Reads only: live/{state} (the rows phones read now, every state) and the
district archives prices/{state}__{district} (open and prepared states).
Prints one line per mandi, "M|State|District|Mandi|rows", one per
archived district, "A|State|district_slug", and one per crop in the live
rows, "C|State|Crop|rows" — plain lines, not JSON, so the Actions log
masks nothing. Public prices only; nothing is written.

Usage (Actions → "State mandis" → Run workflow):
  python tools/state_mandis.py [State, State, ...]
"""
import json
import os
import sys
from collections import Counter

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))

import firebase_admin  # noqa: E402
from firebase_admin import credentials, firestore  # noqa: E402

from daily_prices import ALL_STATES, slug  # noqa: E402


def main():
    firebase_admin.initialize_app(credentials.Certificate(json.loads(os.environ["FIREBASE_SERVICE_ACCOUNT"])))
    db = firestore.client()
    states = [s.strip() for s in " ".join(sys.argv[1:]).split(",") if s.strip()] or ALL_STATES
    archived = {}
    for ref in db.collection("prices").list_documents():
        if "__" in ref.id:
            base, district = ref.id.split("__", 1)
            archived.setdefault(base, []).append(district)
    for state in states:
        ref = db.collection("live").document(slug(state))
        meta = ref.get().to_dict() or {}
        seen = Counter()
        crops_seen = Counter()
        for index in range(int(meta.get("parts") or 0)):
            part = ref.collection("parts").document(str(index)).get().to_dict() or {}
            for item in part.get("r") or []:
                if isinstance(item, dict) and item.get("m"):
                    seen[(str(item.get("d") or "").strip(), str(item["m"]).strip())] += 1
                    if item.get("c"):
                        crops_seen[str(item["c"]).strip()] += 1
        print(f"== {state}: {len(seen)} mandis, {len({d for d, _ in seen})} districts, "
              f"{len(archived.get(slug(state), []))} archived districts")
        for (district, market), n in sorted(seen.items()):
            print(f"M|{state}|{district}|{market}|{n}")
        for district in sorted(archived.get(slug(state), [])):
            print(f"A|{state}|{district}")
        for crop, n in sorted(crops_seen.items()):
            print(f"C|{state}|{crop}|{n}")


if __name__ == "__main__":
    main()
