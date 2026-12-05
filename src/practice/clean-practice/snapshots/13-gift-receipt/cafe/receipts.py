"""Receipts for the customer and tickets for the kitchen, made from an order.

An order is a dict of item names and how many of each, such as {"latte": 2, "scone": 1}.
"""

from cafe.errors import UnknownDiscountError
from cafe.loyalty import STAMPS_FOR_A_FREE_DRINK, LoyaltyCard
from cafe.menu import is_drink, price_of

WIDTH = 24
CURRENCY = "£"
DISCOUNT_PERCENTAGES = {"STUDENT": 10, "STAFF": 25}
VAT_RATE_PERCENT = 20


def make_receipt(
    order: dict[str, int],
    discount_code: str | None = None,
    card: LoyaltyCard | None = None,
) -> str:
    """Return the customer's receipt for an order, as text.

    A discount code of "STUDENT" or "STAFF" takes money off. If a loyalty card is given, the
    receipt shows its stamps; making the receipt doesn't add any.
    """
    items = _priced_items(order)
    subtotal = sum(line_price for item, quantity, line_price in items)
    discount = discount_for(subtotal, discount_code)
    lines = ["LEARN CAFE"] + _item_lines(items) + _total_lines(subtotal, discount)
    if card is not None:
        lines = lines + _stamp_lines(card)
    return "\n".join(lines)


def _priced_items(order: dict[str, int]) -> list[tuple[str, int, int]]:
    return [(item, quantity, price_of(item) * quantity) for item, quantity in order.items()]


def kitchen_ticket(order: dict[str, int]) -> str:
    """Return the ticket that tells the kitchen which food to make for an order."""
    lines = ["KITCHEN"]
    for item, quantity, _ in _priced_items(order):
        if not is_drink(item):
            lines.append(f"{quantity} x {item}")
    return "\n".join(lines)


def gift_receipt(order: dict[str, int]) -> str:
    """Return a receipt to give with a present: what was bought, without the prices."""
    lines = ["LEARN CAFE", "GIFT RECEIPT"]
    for item, quantity, _ in _priced_items(order):
        lines.append(_item_label(item, quantity))
    return "\n".join(lines)


def _item_lines(items: list[tuple[str, int, int]]) -> list[str]:
    return [
        _line(_item_label(item, quantity), _format_price(line_price))
        for item, quantity, line_price in items
    ]


def _item_label(item: str, quantity: int) -> str:
    return f"{item.capitalize()} x{quantity}"


def discount_for(subtotal: int, discount_code: str | None) -> int:
    """Return the discount in pence: 10% off for "STUDENT", 25% off for "STAFF", or 0 for None.

    Raises UnknownDiscountError for any other code.
    """
    if discount_code is None:
        return 0
    if discount_code not in DISCOUNT_PERCENTAGES:
        raise UnknownDiscountError(f"{discount_code!r} isn't a discount code: use STUDENT or STAFF")
    return subtotal * DISCOUNT_PERCENTAGES[discount_code] // 100


def _total_lines(subtotal: int, discount: int) -> list[str]:
    total = subtotal - discount
    lines = [_line("Subtotal", _format_price(subtotal))]
    if discount > 0:
        lines.append(_line("Discount", "-" + _format_price(discount)))
    lines.append(_line("Total", _format_price(total)))
    lines.append(_line("VAT included", _format_price(_vat_in(total))))
    return lines


def _vat_in(total: int) -> int:
    """The VAT already in a price: at 20%, that's 20/120 of it."""
    return total * VAT_RATE_PERCENT // (100 + VAT_RATE_PERCENT)


def _stamp_lines(card: LoyaltyCard) -> list[str]:
    lines = [_line("Stamps", f"{card.stamps} of {STAMPS_FOR_A_FREE_DRINK}")]
    if card.free_drinks > 0:
        lines.append(f"Free drinks: {card.free_drinks}")
    return lines


def _format_price(pence: int) -> str:
    return f"{CURRENCY}{pence / 100:.2f}"


def _line(label: str, value: str) -> str:
    """Lay out one line of a receipt: the label on the left and the value on the right."""
    return label.ljust(WIDTH - len(value)) + value
