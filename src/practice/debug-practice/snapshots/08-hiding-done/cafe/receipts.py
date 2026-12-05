"""Printing a receipt for one order."""

from cafe.loyalty import points_for
from cafe.menu import format_price
from cafe.orders import Order
from cafe.till import CAFE_TIME, Bill, line_total

WIDTH = 34


def row(left: str, right: str) -> str:
    return f"{left}{right:>{WIDTH - len(left)}}"


def format_receipt(order: Order, bill: Bill, notes: list[str] | None = None) -> str:
    """The receipt as text; `notes` are printed at the bottom."""
    rule = "-" * WIDTH
    notes = list(notes or [])
    if bill.happy_hour:
        notes.append("Happy hour: 30% off drinks")
    lines = [
        row("Learn Café", f"Order {order.number}"),
        order.placed_at.astimezone(CAFE_TIME).strftime("%Y-%m-%d %H:%M"),
        rule,
        *(row(f"{line.qty} x {line.item}", format_price(line_total(line))) for line in order.lines),
        rule,
        row("Subtotal", format_price(bill.subtotal)),
        row("Discounts", format_price(-bill.discounts)),
        row("Total", format_price(bill.total)),
    ]
    if order.card:
        lines.append(row(f"Points for {order.card}", str(points_for(bill.total))))
    lines.extend(notes)
    return "\n".join(lines)
