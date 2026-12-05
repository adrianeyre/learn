import pytest

from cafe.discounts import ALL_DISCOUNTS
from cafe.menu import Menu
from cafe.pricing import Discount, PriceCalculator


def price(items, discount_code=None):
    return PriceCalculator(Menu(), ALL_DISCOUNTS).price(items, discount_code)


def test_a_latte_costs_3_20():
    assert price(["latte"]).total == 320


def test_staff_get_20_percent_off():
    assert price(["latte", "scone"], "STAFF").total == 432


def test_happy_hour_takes_50p_off_each_drink():
    assert price(["latte", "tea", "scone"], "HAPPYHOUR").total == 640


def test_an_unknown_discount_code_is_refused():
    with pytest.raises(ValueError, match="FREEBIE is not a discount code"):
        price(["tea"], "FREEBIE")


def test_any_new_discount_plugs_in():
    class TenPenceOff(Discount):
        code = "TENP"

        def amount_off(self, menu_items, subtotal):
            return 10

    calculator = PriceCalculator(Menu(), [TenPenceOff()])
    assert calculator.price(["tea"], "TENP").total == 190
