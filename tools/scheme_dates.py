"""Scheme last dates, read from the schemes' own sites every day (owner, 1 Dec
2026 18:24: "schemes ki date auto honi chahiye — jab bhi koi form khatam ho
to server check kare, upload kare, aur app me likhe ki last date nazdeek
hai").

What it does, each morning (Actions → "Scheme last dates"):
  1. Reads each source's own list of documents (today: the Maharashtra
     Agriculture Department's crop insurance page — open, no CAPTCHA).
  2. Opens the newest documents of this season and reads their words —
     the text inside the PDF, or, for a scanned one, by OCR (Marathi and
     English).
  3. Finds the lines that give a last date ("अंतिम मुदत", "शेवटची तारीख",
     "last date", "cut-off" …) and the date on that line, with the crops it
     names.
  4. Writes Firestore config/scheme_dates; the app shows a date when it is
     a week away and Pro farmers get their 7 / 3 / 1-day alerts.

What is honest about it (Khalihan never guesses a date):
  * A date is published only when it stands on the same line as a
    last-date word, in a document from the scheme's own site, and lies
    ahead (today to 200 days). Every date carries that document's link and
    the day it was read.
  * Read from typed text: published by itself. Read by OCR (a scan): kept
    under "check" for one tap in Khalihan Admin — OCR can misread a digit,
    and a wrong last date costs a farmer his insurance. Admin → Today shows
    it to the owner ("1 scheme last date waits for your look"): his yes
    moves it to "approved" (the app shows items + approved), his no to
    "rejected"; both are kept while the date is ahead, so the same line
    read again tomorrow does not come back to "check".
  * Sites that hide their data (the national crop insurance portal answers
    in code) or put it behind a CAPTCHA (the state GR site) are not read.
  * A source that does not answer leaves yesterday's dates as they were.

The crop insurance order's own timetable (4 Dec 2026). The yearly order
(शासन निर्णय) gives the last dates in a table — "योजनेचे वेळापत्रक", row 1,
"… ऑनलाईन अर्ज करण्याचा अंतिम दिनांक", with a kharif and a rabi cell
("2) दि.15 डिसेंबर, 2026 (गहू बागायती, हरभरा, कांदा …)"). The last-date
words and the dates stand in one row but not on one line, and the PDF's
letters are stored out of order ("रद.15 रिसेंबि"), so the line reader above
finds nothing there. `schedule_dates` reads exactly that row and nothing
else: the page must carry the timetable's heading, the table's kharif and
rabi heads, and row 1 must be the farmers' application row; each date must
be written whole ("दि.DD month, YYYY") with its crops in brackets. The 2026
order is not on the department's list page yet, so its own address on the
same site is named under the source ("also").

Usage:  python tools/scheme_dates.py [--dry] [--today YYYY-MM-DD]
"""
import datetime
import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.error
import urllib.parse
import urllib.request
import urllib.robotparser

AGENT = "KhalihanBot/1.0 (Khalihan, a farmers' app: play.google.com/store/apps/details?id=in.khalihan.app; once a day)"

# The schemes' own pages. `scheme` is the id in the app's scheme list.
SOURCES = [
    {
        "scheme": "pmfby",
        "states": ["Maharashtra"],
        "kind": "krishi_gr_list",
        "url": "https://krishi.maharashtra.gov.in/Site/Common/ViewGr.aspx?Doctype=ed5a4ceb-ad07-4189-b236-f9d191d5752d%3FMenuID%3D2918",
        "title_words": ["विमा"],
        "what": {"en": "Crop insurance (PMFBY): enrolment", "hi": "फ़सल बीमा (PMFBY): नामांकन", "mr": "पीक विमा (PMFBY): नोंदणी"},
        # Documents of the same site that its list page does not show (yet):
        # read every day as well, beside the list's newest ones.
        "also": [
            {
                "title": "सुधारित प्रधानमंत्री पीक विमा योजना खरीप 2026 व रब्बी 2026-27 — शासन निर्णय दि. 3 जुलै 2026",
                "url": "https://krishi.maharashtra.gov.in/Site/Upload/GR/PMFBY%20GR%202026-27%20dtd%2003_07_2026.pdf",
            },
        ],
    },
]

MAX_DOCS = 4  # newest documents per source, per day
MAX_AHEAD = 200  # days

DEV = str.maketrans("०१२३४५६७८९", "0123456789")

# A last date, in the words these documents use. "अंरतम" is how "अंतिम"
# comes out of some PDFs whose letters are stored out of order.
LAST_WORDS = re.compile(
    r"(अंतिम\s*(मुदत|तारीख|दिनांक|दि\.)|अंरतम\s*(मुदत|तािीख|रदनांक)|शेवटची\s*तारीख|शेवटचा\s*दिनांक|"
    r"सहभागाची\s*अंतिम|नोंदणीची\s*अंतिम|आख़िरी\s*तारीख़?|अंतिम\s*तिथि|last\s*date|cut[\s-]*off\s*date)",
    re.I,
)

MONTHS = {
    # Marathi / Hindi, with the spellings OCR and PDFs give
    "जानेवारी": 1, "जनवरी": 1, "फेब्रुवारी": 2, "फेब्रुबारी": 2, "फरवरी": 2, "मार्च": 3, "माच": 3,
    "एप्रिल": 4, "अप्रैल": 4, "मे": 5, "मई": 5, "जून": 6, "जुलै": 7, "जुलाई": 7, "ऑगस्ट": 8, "अगस्त": 8,
    "सप्टेंबर": 9, "सितंबर": 9, "ऑक्टोबर": 10, "आक्टोबर": 10, "ऑक्टोंबर": 10, "अक्टूबर": 10,
    "नोव्हेंबर": 11, "नोव्हेबर": 11, "नवंबर": 11, "डिसेंबर": 12, "डिसेबर": 12, "दिसंबर": 12,
    # English
    "january": 1, "jan": 1, "february": 2, "feb": 2, "march": 3, "mar": 3, "april": 4, "apr": 4,
    "may": 5, "june": 6, "jun": 6, "july": 7, "jul": 7, "august": 8, "aug": 8, "september": 9, "sep": 9,
    "sept": 9, "october": 10, "oct": 10, "november": 11, "nov": 11, "december": 12, "dec": 12,
}
_MONTH_ALT = "|".join(sorted((re.escape(m) for m in MONTHS), key=len, reverse=True))
NUM_DATE = re.compile(r"(?<!\d)(\d{1,2})\s*[./-]\s*(\d{1,2})\s*[./-]\s*(20\d{2}|\d{2})(?!\d)")
WORD_DATE = re.compile(r"(?<!\d)(\d{1,2})\s*(" + _MONTH_ALT + r")\.?,?\s*(20\d{2})?", re.I)

# Crops the line may name: Marathi word → the app's crop words.
CROPS = {
    "गहू बागायती": {"en": "wheat (irrigated)", "hi": "गेहूँ (सिंचित)", "mr": "गहू बागायती"},
    "गहू": {"en": "wheat", "hi": "गेहूँ", "mr": "गहू"},
    "हरभरा": {"en": "gram", "hi": "चना", "mr": "हरभरा"},
    "रब्बी ज्वारी": {"en": "rabi jowar", "hi": "रबी ज्वार", "mr": "रब्बी ज्वारी"},
    "ज्वारी": {"en": "jowar", "hi": "ज्वार", "mr": "ज्वारी"},
    "कांदा": {"en": "onion", "hi": "प्याज़", "mr": "कांदा"},
    "उन्हाळी भात": {"en": "summer rice", "hi": "गर्मी का धान", "mr": "उन्हाळी भात"},
    "उन्हाळी भुईमूग": {"en": "summer groundnut", "hi": "गर्मी की मूँगफली", "mr": "उन्हाळी भुईमूग"},
    "भुईमूग": {"en": "groundnut", "hi": "मूँगफली", "mr": "भुईमूग"},
    "सोयाबीन": {"en": "soybean", "hi": "सोयाबीन", "mr": "सोयाबीन"},
    "कापूस": {"en": "cotton", "hi": "कपास", "mr": "कापूस"},
    "तूर": {"en": "tur", "hi": "अरहर", "mr": "तूर"},
    "मका": {"en": "maize", "hi": "मक्का", "mr": "मका"},
    "भात": {"en": "rice", "hi": "धान", "mr": "भात"},
}


def _get(url, timeout=60):
    req = urllib.request.Request(url, headers={"User-Agent": AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def allowed(url):
    """What robots.txt says for us; a site without one allows everything,
    a site that does not answer is not read today."""
    p = urllib.parse.urlsplit(url)
    rp = urllib.robotparser.RobotFileParser()
    try:
        rp.parse(_get(f"{p.scheme}://{p.netloc}/robots.txt", timeout=30).decode("utf-8", "replace").splitlines())
    except urllib.error.HTTPError as e:
        return e.code not in (401, 403)
    except Exception as e:
        print(f"robots.txt {p.netloc}: {type(e).__name__}: {e}")
        return False
    return rp.can_fetch(AGENT, url)


# ------------------------------------------------------------------ reading


def krishi_docs(html_text, base):
    """The Agriculture Department's list → [(title, published, pdf url)],
    newest first, as the page shows them."""
    import html as h

    out = []
    for row in re.findall(r"<tr>.*?</tr>", html_text, flags=re.S):
        sub = re.search(r'lblsub_\d+">(.*?)</span>', row, flags=re.S)
        day = re.search(r'lblCreatedDate_\d+">(\d{2})/(\d{2})/(\d{4})</span>', row)
        link = re.search(r"href='([^']+\.pdf)'", row) or re.search(r'href="([^"]+\.pdf)"', row)
        if not (sub and link):
            continue
        published = datetime.date(int(day.group(3)), int(day.group(2)), int(day.group(1))) if day else None
        url = urllib.parse.urljoin(base, h.unescape(link.group(1)))
        p = urllib.parse.urlsplit(url)
        url = urllib.parse.urlunsplit((p.scheme, p.netloc, urllib.parse.quote(urllib.parse.unquote(p.path)), p.query, ""))
        out.append((re.sub(r"\s+", " ", h.unescape(sub.group(1))).strip(), published, url))
    return out


def this_season(title, today):
    """A document about this year's or next year's season."""
    t = title.translate(DEV)
    years = {today.year, today.year + 1}
    return any(str(y) in t or f"{y - 1}-{str(y)[2:]}" in t for y in years)


def pdf_pages(path):
    """The words of each page: the PDF's own text, else OCR. → (pages, how)."""
    info = subprocess.run(["pdfinfo", path], capture_output=True, text=True).stdout
    m = re.search(r"Pages:\s+(\d+)", info)
    n = min(int(m.group(1)) if m else 0, 60)
    pages = []
    for i in range(1, n + 1):
        t = subprocess.run(["pdftotext", "-layout", "-f", str(i), "-l", str(i), path, "-"], capture_output=True, text=True).stdout
        pages.append(t)
    count = lambda ps: sum(len(re.findall(r"[ऀ-ॿa-zA-Z]", p)) for p in ps)  # noqa: E731
    # Typed all through — or a long order whose first pages are typed and
    # whose later pages are tables of numbers (the crop insurance order: 481
    # pages, the words in the first 45).
    head = pages[:10]
    if n and (count(pages) / n >= 300 or count(head) / len(head) >= 600):
        return pages, "text"
    with tempfile.TemporaryDirectory() as d:
        pages = []
        for i in range(1, n + 1):
            png = os.path.join(d, "p")
            subprocess.run(["pdftoppm", "-r", "200", "-gray", "-png", "-singlefile", "-f", str(i), "-l", str(i), path, png], check=False)
            t = subprocess.run(["tesseract", png + ".png", "-", "-l", "mar+eng", "--psm", "6"], capture_output=True, text=True).stdout
            pages.append(t)
    return pages, "ocr"


def dates_in(line, today):
    """Every date on [line] that lies ahead (today to MAX_AHEAD days)."""
    t = line.translate(DEV)
    found = []
    for m in NUM_DATE.finditer(t):
        d, mo, y = int(m.group(1)), int(m.group(2)), int(m.group(3))
        found.append((d, mo, y + 2000 if y < 100 else y))
    for m in WORD_DATE.finditer(t):
        mo = MONTHS.get(m.group(2).lower())
        if not mo:
            continue
        y = int(m.group(3)) if m.group(3) else None
        if y is None:  # "15 डिसेंबर": this year, or next if already past
            y = today.year if (mo, int(m.group(1))) >= (today.month, today.day) else today.year + 1
        found.append((int(m.group(1)), mo, y))
    out = []
    for d, mo, y in found:
        try:
            day = datetime.date(y, mo, d)
        except ValueError:
            continue
        if 0 <= (day - today).days <= MAX_AHEAD and day not in out:
            out.append(day)
    return out


def has_date(line):
    t = line.translate(DEV)
    return bool(NUM_DATE.search(t) or any(MONTHS.get(m.group(2).lower()) for m in WORD_DATE.finditer(t)))


def crops_in(line):
    """The crops a line names (the longer name first: "रब्बी ज्वारी" before "ज्वारी")."""
    names = []
    rest = line
    for name in sorted(CROPS, key=len, reverse=True):
        # "मका" also sits inside other words ("कामकाज"): only as a word.
        hit = re.search(r"(?<![ऀ-ॿ])मका(?![ऀ-ॿ])", rest) if name == "मका" else name in rest
        if hit:
            names.append(name)
            rest = rest.replace(name, " ")
    return names


def find_dates(pages, today):
    """[(page, line, date, [crops])] for lines that give a last date."""
    out = []
    for i, page in enumerate(pages, start=1):
        lines = [l.strip() for l in page.splitlines()]
        for j, line in enumerate(lines):
            if not LAST_WORDS.search(line):
                continue
            # A table row often puts the date on the next line — only when
            # this line has none at all (a past date here is not the next
            # row's to take).
            text = line
            if not has_date(line) and j + 1 < len(lines) and not LAST_WORDS.search(lines[j + 1]):
                text = line + " " + lines[j + 1]
            for d in dates_in(text, today):
                out.append((i, re.sub(r"\s+", " ", text)[:200], d, crops_in(text)))
    return out


# --- the crop insurance order's timetable (see the top of this file) ---

# The same words as the PDF stores them (letters out of order) → as written.
_ORDER_WORDS = {
    "िेळापत्रक": "वेळापत्रक", "खिीप": "खरीप", "िब्बी ज्िािी": "रब्बी ज्वारी", "िब्बी": "रब्बी",
    "हिभिा": "हरभरा", "रद.": "दि.", "अंरतम रदनांक": "अंतिम दिनांक", "अजध": "अर्ज", " ि ": " व ", "इति": "इतर",
    "नोव्हेंबि": "नोव्हेंबर", "नोव्हें बि": "नोव्हेंबर", "रिसेंबि": "डिसेंबर", "माचध": "मार्च", "ऑक्टोबि": "ऑक्टोबर",
    "सप्टेंबि": "सप्टेंबर", "जानेिािी": "जानेवारी", "फेब्रुिािी": "फेब्रुवारी", "एरप्रल": "एप्रिल", "ऑग्ट": "ऑगस्ट",
    "ज्वािी": "ज्वारी", "गहु": "गहू", "रपके": "पिके",
}
_SCHEDULE_HEAD = re.compile(r"योजनेचे\s*वेळापत्रक")
_ROW_ONE = re.compile(r"^\s*1\s+\S")
_ROW_TWO = re.compile(r"^\s*2\s+\S")
_APPLY_ROW = re.compile(r"(ऑनलाईन\s*अर्ज|सहभागाचा\s*अर्ज)")
# A date written whole, as the row writes it: "दि.15 डिसेंबर, 2026 (crops)"
# (the 2025 order: "15 डिसेंबर, 2025 (crops)").
_ORDER_DATE = re.compile(
    r"(?<!\d)(?:दि\.\s*)?(\d{1,2})\s*(" + _MONTH_ALT + r")\s*,?\s*(20\d{2})(?:\s*\(([^)]*)\))?"
)


def _as_written(text):
    t = text.translate(DEV)
    for odd, right in _ORDER_WORDS.items():
        t = t.replace(odd, right)
    return t


def schedule_dates(pages, today):
    """[(page, line, date, [crops])] from the order's timetable, row 1 — the
    farmers' last date to apply — and nothing else. Nothing unless the page
    has the heading, the table's two season heads and that row."""
    out = []
    for i, page in enumerate(pages, start=1):
        lines = [_as_written(l) for l in page.splitlines()]
        heads = [j for j, l in enumerate(lines) if _SCHEDULE_HEAD.search(l)]
        if not heads:
            continue
        head = next((j for j in range(heads[0] + 1, len(lines)) if "खरीप" in lines[j] and "रब्बी" in lines[j] and "बाब" in lines[j]), None)
        if head is None:
            continue
        # The rabi cell: every piece of a row line that starts right of the
        # table's kharif head (the row's own words and its kharif date end
        # left of it; a cell's lines are set apart by wide gaps).
        edge = lines[head].index("खरीप") + len("खरीप") + 2
        start = next((j for j in range(head + 1, min(head + 4, len(lines))) if _ROW_ONE.match(lines[j])), None)
        if start is None:
            continue
        end = next((j for j in range(start + 1, len(lines)) if _ROW_TWO.match(lines[j])), None)
        if end is None or end - start > 20:
            continue
        left, right = [], []
        for l in lines[start:end]:
            for m in re.finditer(r"\S+(?: {1,2}\S+)*", l):
                (right if m.start() >= edge else left).append(m.group(0))
        join = lambda parts: re.sub(r"\s+", " ", " ".join(parts)).strip()  # noqa: E731
        what, rabi = join(left), join(right)
        kharif = what
        if not (LAST_WORDS.search(what) and _APPLY_ROW.search(what)):
            continue
        for season, cell in (("खरीप", kharif), ("रब्बी", rabi)):
            for m in _ORDER_DATE.finditer(cell):
                mo = MONTHS.get(m.group(2).lower())
                try:
                    day = datetime.date(int(m.group(3)), mo, int(m.group(1)))
                except (TypeError, ValueError):
                    continue
                if not 0 <= (day - today).days <= MAX_AHEAD:
                    continue
                named = re.sub(r"\s+", " ", m.group(4) or "").strip()
                named = re.sub(r"(?<= )ि(?= |$)", "व", named)  # a lone "ि" is the PDF's "व"
                line = f"योजनेचे वेळापत्रक, बाब 1 (शेतकऱ्यांनी ऑनलाईन अर्ज करण्याचा अंतिम दिनांक) — {season}: दि. {day.day} {m.group(2)} {day.year}"
                if named:
                    line += f" ({named})"
                out.append((i, line[:200], day, sorted(crops_in(named), key=named.index)))
    return out


OTHER_CROPS = {"en": "other crops", "hi": "दूसरी फ़सलें", "mr": "इतर पिके"}


def item(source, doc_url, page, line, day, crops, how, today):
    what = dict(source["what"])
    if crops:
        # "… मका व इतर पीके": the date is for the other crops too — say so,
        # or a farmer of a crop not named would think it is not his.
        other = re.search(r"इतर\s*(पीके|पिके|रपके)", line)
        for lang in ("en", "hi", "mr"):
            names = [CROPS[c][lang] for c in crops] + ([OTHER_CROPS[lang]] if other else [])
            what[lang] = f"{what[lang]} — " + ", ".join(names)
    return {
        "scheme": source["scheme"],
        "d": day.isoformat(),
        "states": source["states"],
        "src": doc_url,
        "page": page,
        "checked": today.strftime("%-d %b %Y"),
        "how": how,
        "line": line,
        "what": what,
    }


def read_source(source, today, fetch=_get, pages_of=pdf_pages):
    """→ (published items, items to check, a note for Admin)."""
    live = fetch is _get
    if live and not allowed(source["url"]):
        return None, None, "robots.txt does not allow it today"
    try:
        page = fetch(source["url"]).decode("utf-8", "replace")
    except Exception as e:
        return None, None, f"the list did not open: {type(e).__name__}"
    docs = [d for d in krishi_docs(page, source["url"]) if any(w in d[0] for w in source["title_words"])]
    docs = [d for d in docs if this_season(d[0], today)][:MAX_DOCS]
    listed = {d[2] for d in docs}
    docs += [(d["title"], None, d["url"]) for d in source.get("also", []) if d["url"] not in listed and this_season(d["title"], today)]
    good, check = [], []
    for title, _, url in docs:
        if live and not allowed(url):
            continue
        try:
            with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as f:
                f.write(fetch(url, timeout=120))
                path = f.name
            pages, how = pages_of(path)
        except Exception as e:
            print(f"  {title[:60]}: {type(e).__name__}: {e}")
            continue
        found = find_dates(pages, today)
        if how == "text":  # the order's timetable is read from typed text only
            found += [f for f in schedule_dates(pages, today) if f[2] not in {g[2] for g in found}]
        print(f"  {title[:70]} — {how}, {len(pages)} pages, {len(found)} last-date lines")
        for p, line, day, crops in found:
            it = item(source, url, p, line, day, crops, how, today)
            (good if how == "text" else check).append(it)
    return good, check, f"{len(docs)} documents of this season read"


def merge(old, new, today):
    """New readings, plus yesterday's dates still ahead from a source that did
    not answer today; past dates dropped; each date once."""
    keep = {}
    for it in (old or []) + (new or []):
        try:
            if datetime.date.fromisoformat(it["d"]) < today:
                continue
        except (KeyError, ValueError):
            continue
        keep[same_date(it)] = it
    return sorted(keep.values(), key=lambda it: (it["d"], it["scheme"]))


def same_date(it):
    """What makes two readings the same date: the scheme, the day, where it
    holds, the document and the line. Not the day it was read on."""
    return (it.get("scheme"), it.get("d"), tuple(it.get("states", [])), it.get("src", ""), it.get("line", ""))


def settle(old, items, check, today):
    """Today's lists for config/scheme_dates. What the owner decided in Admin
    is kept while the date is ahead: a date he confirmed stays published
    (`approved`), one he said is wrong stays away (`rejected`) — neither comes
    back to `check` when tomorrow's run reads the same line again."""
    ahead = lambda key: [it for it in (old.get(key) or []) if it.get("d", "") >= today.isoformat()]  # noqa: E731
    approved, rejected = ahead("approved"), ahead("rejected")
    decided = {same_date(it) for it in approved + rejected}
    return {
        "items": merge([], items, today),
        "check": [it for it in merge([], check, today) if same_date(it) not in decided],
        "approved": approved,
        "rejected": rejected,
    }


def main(argv):
    today = datetime.date.today()
    if "--today" in argv:
        today = datetime.date.fromisoformat(argv[argv.index("--today") + 1])
    dry = "--dry" in argv

    ref = None
    old = {}
    if not dry:
        import firebase_admin
        from firebase_admin import credentials, firestore

        firebase_admin.initialize_app(credentials.Certificate(json.loads(os.environ["FIREBASE_SERVICE_ACCOUNT"])))
        ref = firestore.client().collection("config").document("scheme_dates")
        old = (ref.get().to_dict() or {})

    items, check, notes = [], [], {}
    for s in SOURCES:
        print(f"{s['scheme']}: {s['url']}")
        good, unsure, note = read_source(s, today)
        notes[s["scheme"]] = note
        print(f"  → {note}")
        if good is None:  # the source did not answer: keep its dates
            items += [it for it in old.get("items", []) if it.get("scheme") == s["scheme"]]
            check += [it for it in old.get("check", []) if it.get("scheme") == s["scheme"]]
            continue
        items += good
        check += unsure

    doc = {**settle(old, items, check, today), "notes": notes, "day": today.isoformat()}
    print(json.dumps({k: (len(v) if isinstance(v, list) else v) for k, v in doc.items()}, ensure_ascii=False))
    for it in doc["items"] + doc["check"]:
        print(f"  {it['d']} {it['how']:4} p{it['page']} {it['line'][:90]}")
    if dry:
        return 0
    same = all((old.get(k) or []) == doc[k] for k in ("items", "check", "approved", "rejected"))
    if same and old.get("day") == doc["day"]:
        print("nothing new")
        return 0
    from firebase_admin import firestore

    ref.set({**doc, "at": firestore.SERVER_TIMESTAMP})
    print("config/scheme_dates written")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
