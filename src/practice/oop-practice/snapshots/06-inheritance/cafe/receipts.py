"""The receipt the till prints."""

from cafe.menu import Drink, Food
from cafe.orders import Order

WIDTH = 24


def format_price(pence: int) -> str:
    """Return a price such as 890 as "£8.90"."""
    return f"£{pence // 100}.{pence % 100:02d}"


def row(left: str, right: str) -> str:
    """Return one receipt line: words on the left, a price on the right."""
    return left.ljust(WIDTH - len(right) - 1) + " " + right


def receipt(order: Order) -> str:
    """Return the receipt for an order."""
    lines = ["LEARN CAFE"]
    for item, quantity in order.lines():
        if type(item) == Drink:
            label = item.label()
        elif type(item) == Food:
            label = item.label()
        elif item.name == "gift-card":
            label = "Gift card"
        lines.append(row(f"{label} x{quantity}", format_price(item.unit_price() * quantity)))
    lines.append(row("Total", format_price(order.total())))
    lines.append(row("VAT included", format_price(order.vat())))
    return "\n".join(lines)
