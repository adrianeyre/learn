from cafe import report
from cafe.sales import Sale


def reset_the_day():
    """Every test has to empty the day's running totals first, or it sees the last test's sales."""
    report.sold.clear()
    report.takings.clear()
    report.grand_total = 0


def test_recording_a_sale_adds_it_to_the_day():
    reset_the_day()
    report.record_sale("tea", 1, "", 220)
    report.record_sale("tea", 2, "", 440)
    assert report.sold == {"tea": 3}
    assert report.takings == {"tea": 660}
    assert report.grand_total == 660


def test_finding_the_biggest_order_leaves_the_sales_in_order():
    sales = (Sale("R001", "07:32", "latte", 1, ""), Sale("R002", "07:45", "scone", 4, ""))
    assert report.biggest_order(sales) == sales[1]
    assert sales[0].time == "07:32"


def test_the_report_shows_the_total(capsys):
    reset_the_day()
    report.daily_report("data/sales.csv")
    printed = capsys.readouterr().out
    assert "First sale                 07:32" in printed
    assert "Total                     £92.86" in printed
    assert "Best seller            croissant" in printed
