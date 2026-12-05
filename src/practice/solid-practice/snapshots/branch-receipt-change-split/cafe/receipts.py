"""Lays out receipts and prints them. Changes only when receipts change."""

from cafe.money import pounds

RECEIPT_FILE = "receipts.txt"


def format_receipt(menu_items, price, discount_code, payment_message):
    lines = ["Learn Café"]
    for item in menu_items:
        lines.append(f"{item.name:<20}{pounds(item.price):>8}")
    if price.discount:
        lines.append(f"{'Subtotal':<20}{pounds(price.subtotal):>8}")
        lines.append(f"{discount_code + ' discount':<20}{'-' + pounds(price.discount):>8}")
    lines.append(f"{'TOTAL':<20}{pounds(price.total):>8}")
    lines.append(payment_message)
    return "\n".join(lines)


class ReceiptPrinter:
    """Saves each receipt to receipts.txt and shows it on the screen."""

    def print(self, receipt):
        with open(RECEIPT_FILE, "a", encoding="utf-8") as file:
            file.write(receipt + "\n\n")
        print(receipt)
