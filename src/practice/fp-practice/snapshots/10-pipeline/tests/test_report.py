from cafe import report
from cafe.sales import Sale

LATTES = Sale("R001", "07:32", "latte", 2, "")
SCONES = Sale("R001", "07:32", "scone", 3, "TWOFORONE")
TEA = Sale("R002", "08:03", "tea", 1, "STUDENT")
PRICED = ((LATTES, 640), (SCONES, 500), (TEA, 198))


def report_without_the_time(capsys):
    """Run the report and return what it printed, without the last line: the time it was printed."""
    report.daily_report("data/sales.csv")
    return capsys.readouterr().out.splitlines()[:-1]


def test_pipe_runs_each_step_in_turn():
    assert report.pipe(3, lambda n: n + 1, lambda n: n * 10) == 40


def test_compose_makes_one_function_from_its_steps():
    add_one_then_double = report.compose(lambda n: n + 1, lambda n: n * 2)
    assert add_one_then_double(3) == 8


def test_price_all_pairs_each_sale_with_its_cost():
    prices = {"latte": 320, "scone": 250, "tea": 220}
    assert report.price_all(prices, (LATTES, SCONES, TEA)) == PRICED


def test_total_by_item_adds_up_each_item():
    pairs = [("tea", 220), ("scone", 250), ("tea", 440)]
    assert report.total_by_item(pairs) == {"tea": 660, "scone": 250}


def test_add_to_leaves_the_old_totals_alone():
    before = {"tea": 220}
    assert report.add_to(before, "tea", 440) == {"tea": 660}
    assert before == {"tea": 220}


def test_summarise_adds_up_the_day():
    summary = report.summarise(PRICED)
    assert summary == report.Summary(
        first_sale="07:32",
        receipts=2,
        sold={"latte": 2, "scone": 3, "tea": 1},
        takings={"latte": 640, "scone": 500, "tea": 198},
        total=1338,
        discounted=2,
        biggest=SCONES,
    )


def test_format_report_lays_out_the_summary():
    lines = report.format_report(report.summarise(PRICED))
    assert lines == (
        "LEARN CAFE DAILY SALES",
        "First sale                 07:32",
        "Receipts                       2",
        "Latte x2                   £6.40",
        "Scone x3                   £5.00",
        "Tea x1                     £1.98",
        "Total                     £13.38",
        "Discounted lines               2",
        "Best seller                scone",
        "Biggest order      R001 scone x3",
    )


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
