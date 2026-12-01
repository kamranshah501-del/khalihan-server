"""scheme_dates.py: what it reads as a last date, and what it never does."""
import datetime
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scheme_dates import SOURCES, crops_in, dates_in, find_dates, krishi_docs, merge, read_source, settle, this_season  # noqa: E402

TODAY = datetime.date(2026, 12, 1)
LIST = """<table>
<tr><th>a</th></tr>
<tr> <td> <span id="SitePH_grdupload_lblSN_0">1</span> </td><td> <span id="SitePH_grdupload_lblsub_0">सुधारित प्रधानमंत्री पिक विमा योजना खरीप 2026 व रब्बी 2026-27 करीता शासन निर्णय </span> </td><td> <span id="SitePH_grdupload_lblCreatedDate_0">03/09/2026</span> </td><td> <a class='align-center' href='../../Site/Upload/GR/Kharif 2026 & Rabi 2026-27 GR.pdf' target="_blank"><img src="x.png"/></a> </td> </tr>
<tr> <td> <span id="SitePH_grdupload_lblSN_1">2</span> </td><td> <span id="SitePH_grdupload_lblsub_1">प्रधानमंत्री पिक विमा योजना खरीप २०२४ व रब्बी २०२४-२५ क्रॉप कॅलेंडर</span> </td><td> <span id="SitePH_grdupload_lblCreatedDate_1">08/08/2024</span> </td><td> <a href='../../Site/Upload/GR/old.pdf'>x</a> </td> </tr>
<tr> <td> <span id="SitePH_grdupload_lblSN_2">3</span> </td><td> <span id="SitePH_grdupload_lblsub_2">ज्येष्ठता यादी 2026</span> </td><td> <span id="SitePH_grdupload_lblCreatedDate_2">01/09/2026</span> </td><td> <a href='../../Site/Upload/GR/x.pdf'>x</a> </td> </tr>
</table>"""
GR = [
    "रब्बी हंगाम २०२६-२७ करिता शेतकऱ्यांच्या सहभागाची अंतिम मुदत खालीलप्रमाणे राहील.",
    "रब्बी ज्वारी (बागायत व जिरायत)        शेतकरी सहभागाची अंतिम मुदत   ३० नोव्हेंबर २०२६\n"
    "गहू, हरभरा, रब्बी कांदा              शेतकरी सहभागाची अंतिम मुदत   १५ डिसेंबर २०२६\n"
    "उन्हाळी भात, उन्हाळी भुईमूग           अंतिम मुदत\n                                   ३१.०३.२०२७\n"
    "विमा कंपनीने दि. १५.०१.२०२७ पर्यंत अहवाल सादर करावा.",
]


def test_the_list():
    docs = krishi_docs(LIST, SOURCES[0]["url"])
    assert len(docs) == 3
    title, day, url = docs[0]
    assert day == datetime.date(2026, 9, 3)
    assert url == "https://krishi.maharashtra.gov.in/Site/Upload/GR/Kharif%202026%20%26%20Rabi%202026-27%20GR.pdf"
    assert this_season(title, TODAY)
    assert not this_season(docs[1][0], TODAY)  # 2024-25


def test_dates_ahead_only():
    assert dates_in("अंतिम मुदत १५ डिसेंबर २०२६", TODAY) == [datetime.date(2026, 12, 15)]
    assert dates_in("last date 31.03.2027", TODAY) == [datetime.date(2027, 3, 31)]
    assert dates_in("अंतिम मुदत ३१ जुलै २०२६", TODAY) == []  # gone
    assert dates_in("अंतिम मुदत ३१ जुलै २०२८", TODAY) == []  # too far
    assert dates_in("अंतिम मुदत ३२.१३.२०२६", TODAY) == []  # not a date
    # A day and month alone: the next one.
    assert dates_in("अंतिम मुदत १५ डिसेंबर", TODAY) == [datetime.date(2026, 12, 15)]


def test_last_date_lines_with_their_crops():
    found = find_dates(GR, TODAY)
    got = [(d, set(c)) for _, _, d, c in found]
    assert (datetime.date(2026, 12, 15), {"गहू", "हरभरा", "कांदा"}) in got
    # 30 November is gone on 1 December: not taken, and the next row's date
    # never becomes rabi jowar's.
    assert all("रब्बी ज्वारी" not in c for _, c in got)
    assert len(got) == 2
    # The date on the next line of a table row.
    assert (datetime.date(2027, 3, 31), {"उन्हाळी भात", "उन्हाळी भुईमूग"}) in got
    # A date without a last-date word is never taken.
    assert all(d != datetime.date(2027, 1, 15) for d, _ in got)


def test_crops():
    assert crops_in("रब्बी ज्वारी आणि गहू") == ["रब्बी ज्वारी", "गहू"]


def test_typed_text_is_published_a_scan_waits_for_a_look():
    def fetch(url, timeout=60):
        return LIST.encode() if url == SOURCES[0]["url"] else b"%PDF"

    good, check, note = read_source(SOURCES[0], TODAY, fetch=fetch, pages_of=lambda p: (GR, "text"))
    assert len(good) == 2 and not check  # 15 Dec and 31 Mar (30 Nov is gone)
    it = [g for g in good if g["d"] == "2026-12-15"][0]
    assert it["src"].startswith("https://krishi.maharashtra.gov.in/") and it["checked"] == "1 Dec 2026"
    assert it["states"] == ["Maharashtra"] and it["how"] == "text"
    assert "wheat" in it["what"]["en"] and "गहू" in it["what"]["mr"]

    good, check, _ = read_source(SOURCES[0], TODAY, fetch=fetch, pages_of=lambda p: (GR, "ocr"))
    assert not good and check


def test_a_silent_site_keeps_yesterday():
    def broken(url, timeout=60):
        raise OSError("down")

    good, check, note = read_source(SOURCES[0], TODAY, fetch=broken)
    assert good is None and check is None and "did not open" in note


def test_merge_drops_the_past():
    old = [{"scheme": "pmfby", "d": "2026-12-15", "states": [], "src": "a", "line": "x"},
           {"scheme": "pmfby", "d": "2026-11-20", "states": [], "src": "a", "line": "y"}]
    assert [it["d"] for it in merge(old, old, TODAY)] == ["2026-12-15"]


def test_the_owners_answer_holds_on_the_next_days():
    """A scanned date the owner confirmed stays published and leaves `check`;
    one he said is wrong stays away — although tomorrow's run reads the same
    line again (with a new "checked" day)."""
    read = lambda day, line, checked: {"scheme": "pmfby", "d": day, "states": ["Maharashtra"], "src": "https://x/gr.pdf", "page": 12, "checked": checked, "how": "ocr", "line": line, "what": {"en": "x"}}  # noqa: E731
    yes, no, new = read("2026-12-15", "गहू १५ डिसेंबर", "1 Dec 2026"), read("2026-12-20", "ज्वारी २० डिसेंबर", "1 Dec 2026"), read("2027-03-31", "भात ३१.०३.२०२७", "2 Dec 2026")
    old = {"approved": [yes], "rejected": [no], "check": []}
    again = [read("2026-12-15", "गहू १५ डिसेंबर", "2 Dec 2026"), read("2026-12-20", "ज्वारी २० डिसेंबर", "2 Dec 2026"), new]
    doc = settle(old, [], again, datetime.date(2026, 12, 2))
    assert doc["approved"] == [yes] and doc["rejected"] == [no]
    assert doc["check"] == [new]
    # Once the day has passed, the decision goes too.
    later = settle(old, [], [], datetime.date(2026, 12, 21))
    assert later["approved"] == [] and later["rejected"] == []
    # A first run, before Admin ever wrote anything.
    assert settle({}, [], [new], datetime.date(2026, 12, 2)) == {"items": [], "check": [new], "approved": [], "rejected": []}


if __name__ == "__main__":
    for name, fn in list(globals().items()):
        if name.startswith("test_"):
            fn()
            print("ok", name)
