"""The menu: what the counter sells, and for how much."""

from dataclasses import dataclass

from cafe.ordering.money import Money


@dataclass(frozen=True)
class MenuItem:
    """A value object: a Latte at £3.20 is the same as any other Latte at £3.20."""

    name: str
    price: Money
    drink: bool


MENU = {
    "latte": MenuItem("Latte", Money(320), drink=True),
    "flat-white": MenuItem("Flat White", Money(340), drink=True),
    "tea": MenuItem("Tea", Money(210), drink=True),
    "croissant": MenuItem("Croissant", Money(260), drink=False),
}
