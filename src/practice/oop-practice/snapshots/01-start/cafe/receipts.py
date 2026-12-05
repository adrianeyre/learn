"""The receipt the till prints."""

from typing import Any

from cafe.orders import line_total, order_total, vat_included

WIDTH = 24


def format_price(pence: int) -> str:
    """Return a price such as 890 as "£8.90"."""
    return f"£{pence // 100}.{pence % 100:02d}"


def row(left: str, right: str) -> str:
    """Return one receipt line: words on the left, a price on the right."""
    return left.ljust(WIDTH - len(right) - 1) + " " + right


def receipt(order: dict[str, Any]) -> str:
    """Return the receipt for an order."""
    lines = ["LEARN CAFE"]
    for line in order["lines"]:
        item = line["item"]
        if item["kind"] == "drink":
            label = item["name"].capitalize()
        elif item["kind"] == "food":
            label = item["name"].capitalize()
        elif item["kind"] == "gift card":
            label = "Gift card"
        lines.append(row(f"{label} x{line['quantity']}", format_price(line_total(line))))
    lines.append(row("Total", format_price(order_total(order))))
    lines.append(row("VAT included", format_price(vat_included(order))))
    return "\n".join(lines)
