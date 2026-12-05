import pytest

from cafe.menu import Menu
from cafe.pricing import PriceCalculator


def price(items, discount_code=None):
    return PriceCalculator(Menu()).price(items, discount_code)


def test_a_latte_costs_3_20():
    assert price(["latte"]).total == 320


def test_staff_get_20_percent_off():
    assert price(["latte", "scone"], "STAFF").total == 432


def test_happy_hour_takes_50p_off_each_drink():
    assert price(["latte", "tea", "scone"], "HAPPYHOUR").total == 640


def test_an_unknown_discount_code_is_refused():
    with pytest.raises(ValueError, match="FREEBIE is not a discount code"):
        price(["tea"], "FREEBIE")


def test_students_get_10_percent_off():
    assert price(["latte", "scone"], "STUDENT").total == 486
