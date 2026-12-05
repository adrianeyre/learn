from hypothesis import given
from hypothesis import strategies as st

from cafe.pricing import DISCOUNTS, line_price, two_for_one

PERCENT_OFF = {"STAFF": 25, "STUDENT": 10}

unit_prices = st.integers(min_value=1, max_value=1000)
quantities = st.integers(min_value=1, max_value=20)
discounts = st.sampled_from(["", "STAFF", "STUDENT", "TWOFORONE"])


def test_two_lattes_cost_640():
    assert line_price(320, 2, "") == 640


def test_staff_get_25_percent_off():
    assert line_price(480, 2, "STAFF") == 720


def test_students_get_10_percent_off():
    assert line_price(320, 2, "STUDENT") == 576


def test_two_for_one_charges_for_every_other_item():
    assert line_price(250, 3, "TWOFORONE") == 500


def test_an_unknown_code_pays_full_price():
    assert line_price(320, 2, "HALFPRICE") == 640


def test_each_discount_code_has_a_function():
    assert sorted(DISCOUNTS) == ["", "STAFF", "STUDENT", "TWOFORONE"]
    assert DISCOUNTS["TWOFORONE"] is two_for_one


@given(unit_prices, quantities, discounts)
def test_a_line_never_costs_more_than_full_price(unit_price, quantity, discount):
    assert 0 <= line_price(unit_price, quantity, discount) <= unit_price * quantity


@given(unit_prices, quantities, st.sampled_from(["STAFF", "STUDENT"]))
def test_a_discount_never_takes_off_more_than_it_says(unit_price, quantity, discount):
    full_price = unit_price * quantity
    taken_off = full_price - line_price(unit_price, quantity, discount)
    assert taken_off <= full_price * PERCENT_OFF[discount] / 100


@given(unit_prices, quantities, quantities)
def test_without_a_discount_the_total_is_the_sum_of_the_lines(unit_price, first, second):
    together = line_price(unit_price, first + second, "")
    apart = line_price(unit_price, first, "") + line_price(unit_price, second, "")
    assert together == apart
