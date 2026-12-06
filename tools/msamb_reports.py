"""
MSAMB's own reports → Firestore config/msamb_reports, once a day.

The Maharashtra State Agricultural Marketing Board's SMART page
(msamb.com/smart/smart.htm) lists its weekly market reports, weekly
futures-market reports and its commodity price estimates — PDFs, newest
first, in Marathi and English. The app's "मंडी रिपोर्ट" (v1.0.10; owner,
6 Dec 2026: "MSAMB असली भाव और रिपोर्ट … तुम्हारे सजेशन से डाल दो") shows the
newest of each kind with its date and opens the board's own PDF. We never
copy a number out of them: what a report says stays MSAMB's.

Written: {"items": [{"t": title, "u": pdf url, "k": weekly|futures|forecast|
other, "d": "YYYY-MM-DD" or ""}], "at", "src"} — the Marathi column only,
in the page's order. A page that yields nothing never replaces the last
good list.

    python tools/msamb_reports.py --check   # read and print, write nothing
"""

import datetime
import html
import json
import os
import re
import sys

import requests

PAGE = "https://www.msamb.com/smart/smart.htm"
KEEP = 8
TIMEOUT = 45
HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/124.0 Safari/537.36"
    ),
}

LINK = re.compile(r'<a\s[^>]*href="([^"]+?\.pdf)"[^>]*>(.*?)</a>', re.I | re.S)
# The Marathi copies: "..._mar.pdf", "..._Mar.pdf", "..._mar2.pdf".
MARATHI = re.compile(r"mar\d*\.pdf$", re.I)
DEVANAGARI = re.compile(r"[ऀ-ॿ]")
DATE_IN_TITLE = re.compile(r"(\d{1,2})\.(\d{1,2})\.(\d{4})")
DATE_IN_URL = re.compile(r"_(\d{2})(\d{2})(\d{4})_")


def kind(title, url):
    """weekly (बाजार / किंमत सनियंत्रण), futures (वायदे), forecast (संभाव्य
    किंमतींचा अंदाज), or other."""
    name = url.rsplit("/", 1)[-1]
    if "वायदे" in title or name.startswith("WeeklyF_"):
        return "futures"
    if "अंदाज" in title or "संभाव्य" in title or "forecast" in name.lower():
        return "forecast"
    if "साप्ताहिक" in title or name.startswith("Weekly_"):
        return "weekly"
    return "other"


def _date(d, m, y):
    try:
        return datetime.date(int(y), int(m), int(d)).isoformat()
    except ValueError:
        return ""


def day_of(title, url):
    """The report's date: "07.09.2026" in its title, else "_07092026_" in
    its file name; "" for an estimate, which names a period instead."""
    m = DATE_IN_TITLE.search(title)
    if m:
        found = _date(*m.groups())
        if found:
            return found
    m = DATE_IN_URL.search(url.rsplit("/", 1)[-1])
    return _date(*m.groups()) if m else ""


def clean(text):
    text = re.sub(r"<[^>]+>", " ", text)
    return re.sub(r"\s+", " ", html.unescape(text)).strip()


def parse(page, keep=KEEP):
    """The Marathi reports on the page, newest first as the page lists them."""
    out, seen = [], set()
    for href, inner in LINK.findall(page):
        url = html.unescape(href).strip()
        title = clean(inner)
        if not MARATHI.search(url) or not DEVANAGARI.search(title) or url in seen:
            continue
        if url.startswith("/"):
            url = "https://www.msamb.com" + url
        elif not url.startswith("http"):
            url = "https://www.msamb.com/smart/" + url
        if not url.startswith("https://www.msamb.com/"):
            continue
        seen.add(url)
        out.append({"t": title[:160], "u": url, "k": kind(title, url), "d": day_of(title, url)})
        if len(out) >= keep:
            break
    return out


def main():
    check = "--check" in sys.argv
    response = requests.get(PAGE, headers=HEADERS, timeout=TIMEOUT)
    response.raise_for_status()
    response.encoding = response.encoding or "utf-8"
    items = parse(response.text)
    for it in items:
        print(f"  {it['d'] or '—':10}  {it['k']:8}  {it['t'][:70]}")
    if not items:
        print("MSAMB reports: nothing found on the page — the last list stays")
        sys.exit(1)
    if check:
        return
    import firebase_admin
    from firebase_admin import credentials, firestore
    firebase_admin.initialize_app(credentials.Certificate(json.loads(os.environ["FIREBASE_SERVICE_ACCOUNT"])))
    firestore.client().collection("config").document("msamb_reports").set(
        {"items": items, "at": firestore.SERVER_TIMESTAMP, "src": PAGE}
    )
    print(f"config/msamb_reports written: {len(items)} reports")


if __name__ == "__main__":
    main()
