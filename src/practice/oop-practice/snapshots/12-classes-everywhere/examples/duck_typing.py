"""Lesson 6: duck typing. The till sells anything with label(), unit_price() and vat_in().

Run it from the top of the repository: python -m examples.duck_typing
"""

from cafe.orders import Order
from cafe.receipts import ReceiptPrinter


class Donation:
    """A donation to the café's charity of the month. Not a MenuItem, and not a GiftCard either."""

    def label(self) -> str:
        return "Donation"

    def unit_price(self) -> int:
        return 100

    def vat_in(self, pence: int) -> float:
        return 0.0


order = Order.from_words(["latte"])
order.add(Donation())
print(ReceiptPrinter(order).print_receipt())
