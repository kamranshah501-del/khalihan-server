"""scheme_dates.py: what it reads as a last date, and what it never does."""
import datetime
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scheme_dates import (  # noqa: E402
    SOURCES, crops_in, dates_in, find_dates, item, krishi_docs, merge, read_source, schedule_dates, settle, this_season,
)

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

    listed = {**SOURCES[0], "also": []}  # only the list's documents here
    good, check, note = read_source(listed, TODAY, fetch=fetch, pages_of=lambda p: (GR, "text"))
    assert len(good) == 2 and not check  # 15 Dec and 31 Mar (30 Nov is gone)
    it = [g for g in good if g["d"] == "2026-12-15"][0]
    assert it["src"].startswith("https://krishi.maharashtra.gov.in/") and it["checked"] == "1 Dec 2026"
    assert it["states"] == ["Maharashtra"] and it["how"] == "text"
    assert "wheat" in it["what"]["en"] and "गहू" in it["what"]["mr"]

    good, check, _ = read_source(listed, TODAY, fetch=fetch, pages_of=lambda p: (GR, "ocr"))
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


# The crop insurance orders' timetables, as pdftotext gives them (the
# department's PDFs store some letters out of order: "रद.15 रिसेंबि").
# 2026: Agriculture Dept. order of 3 Jul 2026, page 7; 2025: order of 24 Jun
# 2025, page 5 — from the heading to the start of row 2.
ORDER_2026 = '10. योजनेचे िेळापत्रक :-\n\n               कजधदाि ि रबगि कजधदाि शेतकऱयांसाठी रिमा प्र्ताि सादि किण्याची अंरतम मुदत समान\n    असेल. केंद्र शासनाच्या मागधदशधक सुचनांनूसाि कजधदाि/रबगि कजधदाि शेतकऱयांनी बँकेकिे रिमा\n    प्र्ताि सादि किर्े आरर् बँकांनी कजधदाि/रबगि कजधदाि शेतकऱयांचे प्र्ताि संबंरधत रिमा\n    कंपनीकिे सादि किर्े, याबाबत केंद्र शासनाच्या रद.06.11.2024 िोजीच्या मागधदशधक\n    सुचनांनूसाि िाहील. त्सयातील प्रमुख बाबींकिीता अंरतम मुदत पुढीलप्रमार्े रनरित केलेली आहे :-\n\n     अ. क्र.                          बाब                                     खिीप                         िब्बी\n       1        शेतकऱयांनी (कजधदाि ि रबगि कजधदाि) रद.31 जुलै, 2026                               1)   रद.30        नोव्हेंबि,\n                योजनेतील सहभागाचा अजध सादि किर्े/                                                2026 (िब्बी ज्िािी)\n                रिमा हप्त्सयाची िक्कम कजधदाि ककिा रबगि                                           2)   रद.15        रिसेंबि,\n                कजधदाि शेतकऱयांच्या बँक खात्सयामधून                                              2026 (गहू बागायती,\n                प्राथरमक     सहकािी         सं्था/बँक/आपले                                       हिभिा, कांदा, मका ि\n                सिकाि सेिा केंद्र/ रिमा प्ररतरनधी यांनी                                          इति पीके)\n                कपात किर्े / शेतकऱयांनी ऑनलाईन अजध                                               3) रद.31 माचध, 2027\n                किण्याचा अंरतम रदनांक.                                                           (उन्हाळी भात, उन्हाळी\n                                                                                                 भुईमूग)\n       2        कजधदाि शेतकऱयांनी रिमा संिरक्षत क्षेत्रांमध्ये रिमा        नोंदर्ीच्या    अंरतम रिमा नोंदर्ीच्या अंरतम'
ORDER_2025 = '9. योजनेचे वेळापत्रक:\n         कजधदाि व रबगि कजधदाि शेतकऱयांसाठी रवमा प्र्ताव सादि किण्याची अंरतम मुदत समान असेल. केंद्र\nशासनाच्या मागधदशधक सूचनांनुसाि कजधदाि/रबगि कजधदाि शेतकऱयांनी बँकेकिे रवमा प्र्ताव सादि किर्े आरर्\nबँकांनी कजधदाि/रबगि कजधदाि शेतकऱयांचे प्र्ताव संबध\n                                                 ं ीत रवमा कंपनीकिे सादि किर्े याबाबत केंद्र\nशासनाच्या वि.6.11.2024 रोजीच्या मागभिशभक सूचनांनुसाि राहील. त्यातील प्रमुख बाबींकरीता अंरतम मुदत\nखालील प्रमार्े रनरित केलेली आहे .\n\nअ.क्र.                           बाब                                  खिीप                             िब्बी\n  1      शेतकऱयांनी      (कजधदाि       व    रबगि    कजधदाि) 31 जुलै, 2025                 30 नोव्हें बि, 2025 (िब्बी\n         योजनेतील सहभागाचा अजध सादि किर्े/ रवमा                                           ज्वािी)\n         हप्त्सयाची िक्कम कजधदाि ककवा रबगि कजधदाि                                         15 रिसेंबि, 2025 (गहु बा.\n         शेतकऱयांच्या      बँक     खात्सयामधून      प्राथरमक                              हिभिा, कांदा व इति रपके )\n         सहकािी सं्था/बँक/आपले सिकाि सेवा केंद्र/                                         31 माचध, 2026 (उन्हाळी\n         रवमा प्ररतरनधी यांनी कपात किर्े / शेतकऱयांनी                                     भात, उन्हाळी भुईमूग)\n         ऑनलाईन अजध किण्याचा अंरतम रदनांक.\n  2      कजधदाि शेतकऱयांनी रवमा संिरक्षत क्षेत्रांमध्ये रवमा       नोंदर्ीच्या     अंरतम रवमा       नोंदर्ीच्या   अंरतम'


def test_the_orders_timetable():
    """Row 1 of "योजनेचे वेळापत्रक" — the farmers' last date to apply —
    with its crops; the dates already gone are left out."""
    got = schedule_dates([ORDER_2026], datetime.date(2026, 11, 20))
    assert [(str(d), c) for _, _, d, c in got] == [
        ("2026-11-30", ["रब्बी ज्वारी"]),
        ("2026-12-15", ["गहू बागायती", "हरभरा", "कांदा", "मका"]),
        ("2027-03-31", ["उन्हाळी भात", "उन्हाळी भुईमूग"]),
    ]
    assert all(p == 1 for p, _, _, _ in got)
    assert "दि. 15 डिसेंबर 2026 (गहू बागायती, हरभरा, कांदा, मका व इतर पीके)" in got[1][1]
    # On 4 Dec: 30 Nov is gone.
    assert [str(d) for _, _, d, _ in schedule_dates([ORDER_2026], datetime.date(2026, 12, 4))] == ["2026-12-15", "2027-03-31"]
    # In July, the kharif date too (no crops named: every notified crop).
    july = schedule_dates([ORDER_2026], datetime.date(2026, 7, 10))
    assert (str(july[0][2]), july[0][3]) == ("2026-07-31", [])
    # The 2025 order (dates without "दि.") reads the same way.
    assert [str(d) for _, _, d, _ in schedule_dates([ORDER_2025], datetime.date(2025, 11, 20))] == ["2025-11-30", "2025-12-15", "2026-03-31"]
    # The line reader finds nothing in these tables — why this reader exists.
    assert find_dates([ORDER_2026], datetime.date(2026, 11, 20)) == []


def test_the_timetable_reader_takes_nothing_else():
    rows = ORDER_2026.splitlines()
    # Without the heading: nothing.
    assert schedule_dates(["\n".join(rows[1:])], datetime.date(2026, 11, 20)) == []
    # Without the table's season heads: nothing.
    assert schedule_dates(["\n".join(l for l in rows if "बाब" not in l)], datetime.date(2026, 11, 20)) == []
    # Row 1 must be the farmers' application row: another row 1, nothing.
    other = ORDER_2026.replace("ऑनलाईन", "ऑफलाईन").replace("सहभागाचा", "सहभाग")
    assert schedule_dates([other], datetime.date(2026, 11, 20)) == []
    # A date written short ("15 डिसें.") or without its year is not taken.
    short = ORDER_2026.replace("रिसेंबि,", "रिसें.,")
    assert "2026-12-15" not in [str(d) for _, _, d, _ in schedule_dates([short], datetime.date(2026, 11, 20))]


def test_the_order_named_beside_the_list_is_read_too():
    """The 2026 order is not on the list page: it is read from its own
    address (`also`), typed text → published, with "other crops" said."""
    also = SOURCES[0]["also"][0]["url"]
    assert also.startswith("https://krishi.maharashtra.gov.in/Site/Upload/GR/")
    asked = []

    def fetch(url, timeout=60):
        asked.append(url)
        return LIST.encode() if url == SOURCES[0]["url"] else b"%PDF"

    def pages_of(path):
        return ([ORDER_2026], "text") if asked[-1] == also else ([], "text")

    good, check, note = read_source(SOURCES[0], datetime.date(2026, 12, 4), fetch=fetch, pages_of=pages_of)
    assert also in asked and not check
    dec = [g for g in good if g["d"] == "2026-12-15"]
    assert len(dec) == 1 and dec[0]["src"] == also and dec[0]["how"] == "text"
    assert dec[0]["what"]["en"] == "Crop insurance (PMFBY): enrolment — wheat (irrigated), gram, onion, maize, other crops"
    assert dec[0]["what"]["mr"].endswith("गहू बागायती, हरभरा, कांदा, मका, इतर पिके")
    assert "2027-03-31" in [g["d"] for g in good]
    # A scan of the same table waits for the owner (the timetable reader
    # reads typed text only).
    good, check, _ = read_source(SOURCES[0], datetime.date(2026, 12, 4), fetch=fetch, pages_of=lambda p: ([ORDER_2026], "ocr"))
    assert not good


def test_other_crops_only_when_the_line_says_so():
    it = item(SOURCES[0], "https://x/gr.pdf", 7, "… (रब्बी ज्वारी)", datetime.date(2026, 11, 30), ["रब्बी ज्वारी"], "text", datetime.date(2026, 11, 20))
    assert it["what"]["en"].endswith("— rabi jowar")


if __name__ == "__main__":
    for name, fn in list(globals().items()):
        if name.startswith("test_"):
            fn()
            print("ok", name)
