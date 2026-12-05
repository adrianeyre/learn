"""Receipts for the customer and tickets for the kitchen, made from an order.

An order is a dict of item names and how many of each, such as {"latte": 2, "scone": 1}.
"""

from cafe.errors import UnknownDiscountError
from cafe.loyalty import LoyaltyCard
from cafe.menu import price_of

WIDTH = 24
CURRENCY = "£"
DRINKS = ["latte", "flat white", "tea", "hot chocolate"]


def make_receipt(
    order: dict[str, int],
    discount_code: str | None = None,
    card: LoyaltyCard | None = None,
    kitchen: bool = False,
    save_to: str | None = None,
    lang: str = "en",
) -> str:
    """Return the customer's receipt for an order, as text.

    A discount code of "STUDENT" or "STAFF" takes money off. If a loyalty card is given, the
    receipt shows its stamps; making the receipt doesn't add any.
    """
    if kitchen:
        return kitchen_ticket(order)
    items = _priced_items(order)
    subtotal = sum(line_price for item, quantity, line_price in items)
    discount = discount_for(subtotal, discount_code)
    lines = ["LEARN CAFE"] + _item_lines(items) + _total_lines(subtotal, discount)
    if card is not None:
        lines = lines + _stamp_lines(card)
    return "\n".join(lines)


def _priced_items(order: dict[str, int]) -> list[tuple[str, int, int]]:
    return [(item, quantity, price_of(item) * quantity) for item, quantity in order.items()]


def is_drink(item: str) -> bool:
    """Return True if the item is made by the barista rather than the kitchen."""
    return item in DRINKS


def kitchen_ticket(order: dict[str, int]) -> str:
    """Return the ticket that tells the kitchen which food to make for an order."""
    lines = ["KITCHEN"]
    for item, quantity, _ in _priced_items(order):
        if not is_drink(item):
            lines.append(str(quantity) + " x " + item)
    return "\n".join(lines)


def _item_lines(items: list[tuple[str, int, int]]) -> list[str]:
    lines = []
    for item, quantity, line_price in items:
        shown_price = CURRENCY + "%.2f" % (line_price / 100)
        lines.append(
            (item.capitalize() + " x" + str(quantity)).ljust(WIDTH - len(shown_price)) + shown_price
        )
    return lines


def discount_for(subtotal: int, discount_code: str | None) -> int:
    """Return the discount in pence: 10% off for "STUDENT", 25% off for "STAFF", or 0 for None.

    Raises UnknownDiscountError for any other code.
    """
    if discount_code is not None:
        if discount_code == "STUDENT":
            return subtotal * 10 // 100
        else:
            if discount_code == "STAFF":
                return subtotal * 25 // 100
            else:
                raise UnknownDiscountError(
                    f"{discount_code!r} isn't a discount code: use STUDENT or STAFF"
                )
    else:
        return 0


def _total_lines(subtotal: int, discount: int) -> list[str]:
    lines = []
    shown_price = CURRENCY + "%.2f" % (subtotal / 100)
    lines.append("Subtotal".ljust(WIDTH - len(shown_price)) + shown_price)
    if discount > 0:
        shown_price = "-" + CURRENCY + "%.2f" % (discount / 100)
        lines.append("Discount".ljust(WIDTH - len(shown_price)) + shown_price)
    total = subtotal - discount
    shown_price = CURRENCY + "%.2f" % (total / 100)
    lines.append("Total".ljust(WIDTH - len(shown_price)) + shown_price)
    # Our prices already include VAT at 20%, so the VAT is 20/120, or 1/6, of the total.
    vat = total // 6
    shown_price = CURRENCY + "%.2f" % (vat / 100)
    lines.append("VAT included".ljust(WIDTH - len(shown_price)) + shown_price)
    return lines


def _stamp_lines(card: LoyaltyCard) -> list[str]:
    lines = []
    stamps = str(card.stamps) + " of 10"
    lines.append("Stamps".ljust(WIDTH - len(stamps)) + stamps)
    if card.free_drinks > 0:
        lines.append("Free drinks: " + str(card.free_drinks))
    return lines
