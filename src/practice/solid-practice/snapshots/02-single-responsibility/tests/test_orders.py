import pytest

from cafe.orders import OrderService
from cafe.payments import CardPayment, CashPayment


def test_an_order_is_priced_paid_for_and_printed():
    receipt = OrderService().place_order(["latte", "scone"], "STAFF", CardPayment())
    assert "£4.32" in receipt


def test_not_enough_cash_is_declined():
    with pytest.raises(ValueError, match="payment declined"):
        OrderService().place_order(["latte"], None, CashPayment(100))
