"""The Learn Café's menu: what we sell, what it costs and what's in it. This is the truth the assistant answers from."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Item:
    name: str
    price: int  # in pence
    allergens: tuple[str, ...] = ()
    vegan: bool = False
    milk_drink: bool = False  # can be made with whole, oat or soya milk


MENU: dict[str, Item] = {
    "latte": Item("Latte", 320, ("milk",), milk_drink=True),
    "flat white": Item("Flat white", 330, ("milk",), milk_drink=True),
    "cappuccino": Item("Cappuccino", 310, ("milk",), milk_drink=True),
    "hot chocolate": Item("Hot chocolate", 300, ("milk",), milk_drink=True),
    "tea": Item("Tea", 220, (), vegan=True),
    "scone": Item("Scone", 250, ("gluten", "milk", "egg")),
    "muffin": Item("Blueberry muffin", 260, ("gluten", "milk", "egg")),
    "toastie": Item("Cheese toastie", 450, ("gluten", "milk")),
    "flapjack": Item("Flapjack", 220, ("gluten",), vegan=True),
    "brownie": Item("Brownie", 280, ("milk", "egg", "nuts")),
}
MILKS = ("whole", "oat", "soya")
HOURS = "Monday to Friday 7:30am to 5pm, Saturday and Sunday 9am to 4pm"


def find(name: str) -> Item | None:
    """The menu item called `name`, or None if we don't sell it."""
    return MENU.get(name.strip().lower())


def pounds(pence: int) -> str:
    return f"£{pence / 100:.2f}"
