"""Tests for the pure core: plain values in, plain values out. No files, no captured output, no mocks."""

from datetime import datetime

from hypothesis import given
from hypothesis import strategies as st

from cafe import report
from cafe.pricing import DISCOUNTS
from cafe.sales import Sale

LATTES = Sale("R001", "07:32", "latte", 2, "")
SCONES = Sale("R001", "07:32", "scone", 3, "TWOFORONE")
TEA = Sale("R002", "08:03", "tea", 1, "STUDENT")
PRICED = ((LATTES, 640), (SCONES, 500), (TEA, 198))
PRICES = {"latte": 320, "scone": 250, "tea": 220}
NINE_O_CLOCK = datetime(2026, 12, 1, 21, 0)

# Made-up days of sales for hypothesis: each is at least one line, of the café's items and discount codes.
sales = st.builds(
    Sale,
    receipt=st.sampled_from(["R001", "R002", "R003"]),
    time=st.just("09:00"),
    item=st.sampled_from(sorted(PRICES)),
    quantity=st.integers(min_value=1, max_value=10),
    discount=st.sampled_from(sorted(DISCOUNTS)),
)
days = st.lists(sales, min_size=1, max_size=30)


def test_pipe_runs_each_step_in_turn():
    assert report.pipe(3, lambda n: n + 1, lambda n: n * 10) == 40


def test_compose_makes_one_function_from_its_steps():
    add_one_then_double = report.compose(lambda n: n + 1, lambda n: n * 2)
    assert add_one_then_double(3) == 8


def test_price_all_pairs_each_sale_with_its_cost():
    assert tuple(report.price_all(PRICES, (LATTES, SCONES, TEA))) == PRICED


def test_add_to_leaves_the_old_totals_alone():
    before = {"tea": 220}
    assert report.add_to(before, "tea", 440) == {"tea": 660}
    assert before == {"tea": 220}


def test_summarise_adds_up_the_day():
    assert report.summarise(PRICED) == report.Summary(
        first_sale="07:32",
        receipts=2,
        sold={"latte": 2, "scone": 3, "tea": 1},
        takings={"latte": 640, "scone": 500, "tea": 198},
        total=1338,
        discounted=2,
        biggest=SCONES,
    )


def test_the_report_is_plain_lines_of_text():
    assert report.report_lines(PRICED, NINE_O_CLOCK) == (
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
        "Printed 2026-12-01 21:00",
    )


def test_the_audit_has_a_line_for_each_priced_sale():
    assert tuple(report.audit_lines(PRICED)) == ("latte,2,,640", "scone,3,TWOFORONE,500", "tea,1,STUDENT,198")


@given(days)
def test_the_total_is_always_the_sum_of_the_item_takings(day):
    summary = report.summarise(report.price_all(PRICES, day))
    assert summary.total == sum(summary.takings.values())


@given(days)
def test_the_items_sold_always_add_up_to_every_line(day):
    summary = report.summarise(report.price_all(PRICES, day))
    assert sum(summary.sold.values()) == sum(sale.quantity for sale in day)


@given(days)
def test_the_same_sales_always_give_the_same_report(day):
    priced = tuple(report.price_all(PRICES, day))
    assert report.report_lines(priced, NINE_O_CLOCK) == report.report_lines(priced, NINE_O_CLOCK)
