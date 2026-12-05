from cafe import report
from cafe.sales import Sale


def report_without_the_time(capsys):
    """Run the report and return what it printed, without the last line: the time it was printed."""
    report.daily_report("data/sales.csv")
    return capsys.readouterr().out.splitlines()[:-1]


def test_total_by_item_adds_up_each_item():
    pairs = [("tea", 220), ("scone", 250), ("tea", 440)]
    assert report.total_by_item(pairs) == {"tea": 660, "scone": 250}


def test_add_to_leaves_the_old_totals_alone():
    before = {"tea": 220}
    assert report.add_to(before, "tea", 440) == {"tea": 660}
    assert before == {"tea": 220}


def test_item_lines_has_a_line_for_each_item_in_order():
    lines = report.item_lines({"tea": 3, "latte": 2}, {"tea": 660, "latte": 640})
    assert lines == [
        "Latte x2                   £6.40",
        "Tea x3                     £6.60",
    ]


def test_finding_the_biggest_order_leaves_the_sales_in_order():
    sales = (Sale("R001", "07:32", "latte", 1, ""), Sale("R002", "07:45", "scone", 4, ""))
    assert report.biggest_order(sales) == sales[1]
    assert sales[0].time == "07:32"


def test_the_report_shows_the_total(capsys):
    printed = report_without_the_time(capsys)
    assert "First sale                 07:32" in printed
    assert "Total                     £92.86" in printed
    assert "Best seller            croissant" in printed


def test_running_the_report_twice_prints_the_same_report(capsys):
    assert report_without_the_time(capsys) == report_without_the_time(capsys)
