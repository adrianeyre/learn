"""The Learn Café's menu: what each item costs, and the steps the kitchen takes to make it."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Item:
    name: str
    price: int  # in pence, so the sums are always exact
    steps: tuple[str, ...]
    milky: bool = False  # True if it can be made with oat milk instead of dairy


MENU = {
    item.name: item
    for item in [
        Item("espresso", 220, ("grind beans", "pull shot")),
        Item("latte", 320, ("grind beans", "pull shot", "steam milk"), milky=True),
        Item("cappuccino", 320, ("grind beans", "pull shot", "steam milk"), milky=True),
        Item("flat white", 340, ("grind beans", "pull shot", "steam milk"), milky=True),
        Item("hot chocolate", 300, ("steam milk", "stir in chocolate"), milky=True),
        Item("tea", 200, ("boil water", "brew tea")),
        Item("cheese toastie", 450, ("build toastie", "toast in oven")),
        Item("croissant", 260, ("take from cabinet",)),
        Item("blueberry muffin", 280, ("take from cabinet",)),
    ]
}

MILKS = ("dairy", "oat")


def price(pence):
    """Shows an amount in pence as pounds, such as £3.20."""
    return f"£{pence // 100}.{pence % 100:02d}"
