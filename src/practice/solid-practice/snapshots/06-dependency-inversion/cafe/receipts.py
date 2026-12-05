"""Lays out receipts, and the printers that can print them."""

from abc import ABC, abstractmethod

from cafe.money import pounds

RECEIPT_FILE = "receipts.txt"


def format_receipt(menu_items, price, discount_code, payment_message):
    lines = ["Learn Café"]
    for item in menu_items:
        lines.append(f"{item.name:<20}{pounds(item.price):>8}")
    if price.discount:
        lines.append(f"{'Subtotal':<20}{pounds(price.subtotal):>8}")
        lines.append(f"{discount_code + ' discount':<20}{'-' + pounds(price.discount):>8}")
    lines.append(f"{'Total':<20}{pounds(price.total):>8}")
    lines.append(payment_message)
    return "\n".join(lines)


class ReceiptPrinter(ABC):
    """Anything that can print a receipt. OrderService depends on this, not on a real printer."""

    @abstractmethod
    def print(self, receipt): ...


class TillPrinter(ReceiptPrinter):
    """The real printer at the till: saves each receipt to receipts.txt and shows it on the screen."""

    def print(self, receipt):
        with open(RECEIPT_FILE, "a", encoding="utf-8") as file:
            file.write(receipt + "\n\n")
        print(receipt)
