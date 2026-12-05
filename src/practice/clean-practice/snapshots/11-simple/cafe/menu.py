"""The Learn Café menu: what each item costs, in pence, and which items are drinks."""

from cafe.errors import UnknownItemError

PRICES: dict[str, int] = {
    "latte": 320,
    "flat white": 300,
    "tea": 210,
    "hot chocolate": 340,
    "scone": 250,
    "brownie": 260,
    "toastie": 450,
}
DRINKS = {"latte", "flat white", "tea", "hot chocolate"}


def price_of(item: str) -> int:
    """Return the price of one of an item, in pence.

    Raises UnknownItemError if the item isn't on the menu.
    """
    if item not in PRICES:
        raise UnknownItemError(f"{item!r} isn't on the menu")
    return PRICES[item]


def is_drink(item: str) -> bool:
    """Return True if the item is made by the barista rather than the kitchen."""
    return item in DRINKS
