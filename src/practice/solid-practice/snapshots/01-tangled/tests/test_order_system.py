import pytest

from cafe.order_system import OrderSystem
from cafe.payments import CardPayment, CashPayment


def test_a_latte_costs_3_20():
    receipt = OrderSystem().place_order(["latte"], None, CardPayment())
    assert "Total                  £3.20" in receipt


def test_staff_get_20_percent_off():
    receipt = OrderSystem().place_order(["latte", "scone"], "STAFF", CardPayment())
    assert "Total                  £4.32" in receipt


def test_happy_hour_takes_50p_off_each_drink():
    receipt = OrderSystem().place_order(["latte", "tea", "scone"], "HAPPYHOUR", CardPayment())
    assert "Total                  £6.40" in receipt


def test_the_receipt_lists_each_item():
    receipt = OrderSystem().place_order(["coffee", "toast"], None, CardPayment())
    assert "coffee                 £2.50" in receipt
    assert "toast                  £1.50" in receipt


def test_an_item_not_on_the_menu_is_refused():
    with pytest.raises(ValueError, match="cake is not on the menu"):
        OrderSystem().place_order(["cake"], None, CardPayment())


def test_an_unknown_discount_code_is_refused():
    with pytest.raises(ValueError, match="FREEBIE is not a discount code"):
        OrderSystem().place_order(["tea"], "FREEBIE", CardPayment())


def test_not_enough_cash_is_declined():
    with pytest.raises(ValueError, match="payment declined"):
        OrderSystem().place_order(["latte"], None, CashPayment(100))
