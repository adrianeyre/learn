"""The receipt the till prints."""

from cafe.formatting import format_price, row
from cafe.orders import Order

def receipt(order: Order) -> str:
    """Return the receipt for an order."""
    lines = ["LEARN CAFE"]
    for item, quantity in order.lines():
        lines.append(row(f"{item.label()} x{quantity}", format_price(item.unit_price() * quantity)))
    lines.append(row("Total", format_price(order.total())))
    lines.append(row("VAT included", format_price(order.vat())))
    return "\n".join(lines)
