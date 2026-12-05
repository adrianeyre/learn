import pytest

from cafe.discounts import ALL_DISCOUNTS
from cafe.menu import Menu
from cafe.orders import OrderService
from cafe.payments import CardPayment, CashPayment
from cafe.pricing import PriceCalculator
from cafe.receipts import ReceiptPrinter


class FakePrinter(ReceiptPrinter):
    """Keeps receipts in a list instead of printing them, so tests leave nothing behind."""

    def __init__(self):
        self.printed = []

    def print(self, receipt):
        self.printed.append(receipt)


def order_service(printer):
    menu = Menu()
    return OrderService(menu, PriceCalculator(menu, ALL_DISCOUNTS), printer)


def test_an_order_is_priced_paid_for_and_printed():
    printer = FakePrinter()
    order_service(printer).place_order(["latte", "scone"], "STAFF", CardPayment())
    assert len(printer.printed) == 1
    assert "£4.32" in printer.printed[0]


def test_a_declined_order_prints_nothing():
    printer = FakePrinter()
    with pytest.raises(ValueError, match="payment declined"):
        order_service(printer).place_order(["latte"], None, CashPayment(100))
    assert printer.printed == []
