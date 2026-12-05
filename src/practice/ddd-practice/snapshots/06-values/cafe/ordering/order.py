"""An Order: an entity."""

from dataclasses import dataclass, field

from cafe.ordering.money import Money


@dataclass(eq=False)
class Order:
    """A Customer's Order. An entity: it's known by its number, not by what's in it.

    Two Orders for a latte are still two different Orders, and an Order is the same Order even if its contents change.
    """

    number: int
    customer: str
    menu_items: list = field(default_factory=list)
    total: Money = Money(0)
    drinks: int = 0

    def __eq__(self, other):
        return isinstance(other, Order) and self.number == other.number

    def __hash__(self):
        return hash(self.number)
