"""Orders: the tasks the kitchen works through."""

from dataclasses import dataclass

from kitchen.menu import DRINKS


@dataclass(frozen=True)
class Order:
    number: int
    drink: str


def morning_rush(count: int = 6) -> list[Order]:
    """The first orders of the day: one of each drink, in menu order (cold brew is never ordered this early)."""
    return [Order(number, DRINKS[(number - 1) % 6]) for number in range(1, count + 1)]
