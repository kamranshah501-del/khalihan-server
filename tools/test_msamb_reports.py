"""msamb_reports.py: what it reads off MSAMB's SMART page (a cut of the real
page as it stood on 6 Dec 2026)."""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from msamb_reports import day_of, kind, parse  # noqa: E402

PAGE = """<table style="float: left; width: 39%;" bgcolor="white"><tbody>
<tr style="Height:40px"><td align="left"><b>मराठी आवृत्ती</b></td></tr>
<tr><td class="style5" align="left"><a href="https://www.msamb.com/smart/WeeklyF_07092026_mar.pdf" target="_blank"> साप्ताहिक वायदे बाजार अहवाल 07.09.2026  </a></td></tr>
<tr><td class="style5" align="left"><a href="https://www.msamb.com/smart/Weekly_07092026_Mar.pdf" target="_blank"> साप्ताहिक किंमत सनियंत्रण अहवाल 07.09.2026 </a></td></tr>
<tr><td class="style5" align="left"><a href="https://www.msamb.com/smart/WeeklyF_09032026_Mar.pdf" target="_blank"> साप्ताहिक वायदे बाजार अहवाल 09.03.2026  अखेर </a></td></tr>
<tr><td class="style5" align="left"><a href="https://www.msamb.com/smart/Commodity_Forecast_Oct-Dec25_mar2.pdf" target="_blank">शेतमालाच्या संभाव्य किंमतींचा अंदाज अहवाल  (ऑक्टोबर ते डिसेंबर 2025 साठी) - सप्टेंबर २०२५ मध्ये प्रकाशित</a></td></tr>
<tr><td class="style5" align="left"><a href="https://www.msamb.com/smart/Weekly_01042025_mar.pdf" target="_blank"> साप्ताहिक बाजार अहवाल 24 मार्च अखेर</a></td></tr>
<tr><td class="style5" align="left"><a href="https://www.msamb.com/smart/Weekly_01042025_mar.pdf" target="_blank"> साप्ताहिक बाजार अहवाल 01.04.2025 अखेर</a></td></tr>
</tbody></table>
<table style="float: right;"><tbody>
<tr><td><b>इंग्रजी आवृत्ती</b></td></tr>
<tr><td><a href="https://www.msamb.com/smart/Weekly_07092026_Eng.pdf" target="_blank">Weekly Prices Monitoring Report 07.09.2026</a></td></tr>
<tr><td><a href="https://evil.example.com/x_mar.pdf">साप्ताहिक बाजार अहवाल</a></td></tr>
</tbody></table>"""


def test_the_marathi_reports_newest_first():
    items = parse(PAGE)
    assert [i["k"] for i in items] == ["futures", "weekly", "futures", "forecast", "weekly"]
    assert items[0] == {
        "t": "साप्ताहिक वायदे बाजार अहवाल 07.09.2026",
        "u": "https://www.msamb.com/smart/WeeklyF_07092026_mar.pdf",
        "k": "futures",
        "d": "2026-09-07",
    }
    assert items[2]["d"] == "2026-03-09"
    # An estimate names a period, not a day.
    assert items[3]["d"] == ""
    # A title without a date: the file name's date. A file listed twice: once.
    assert items[4]["d"] == "2025-04-01"
    assert len({i["u"] for i in items}) == len(items)
    # The English copies and other sites are left out.
    assert all("msamb.com/smart/" in i["u"] and "Eng" not in i["u"] for i in items)


def test_kind_and_day():
    assert kind("साप्ताहिक बाजार अहवाल 26.08.2025 अखेर", "x/Weekly_26082025_Mar.pdf") == "weekly"
    assert kind("संभाव्य किंमतींचा अहवाल", "x/All_comm_oct-dec24_Mar.pdf") == "forecast"
    assert day_of("अहवाल 31.02.2026", "x/Weekly_.pdf") == ""
    assert day_of("अहवाल", "x/Weekly_092062025_mar.pdf") == ""


def test_keep():
    assert len(parse(PAGE, keep=2)) == 2


if __name__ == "__main__":
    for name, fn in list(globals().items()):
        if name.startswith("test_") and callable(fn):
            fn()
            print("ok", name)
