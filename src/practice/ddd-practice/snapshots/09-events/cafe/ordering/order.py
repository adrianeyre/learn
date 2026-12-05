"""The Order aggregate: an Order and its lines, changed only through the Order."""

from dataclasses import dataclass

from cafe.ordering.events import OrderPlaced
from cafe.ordering.menu import MenuItem
from cafe.ordering.money import Money

MAX_QUANTITY = 20


class OrderError(Exception):
    """Something tried to break one of an Order's rules."""


@dataclass(frozen=True)
class OrderLine:
    """A value object: some of one Menu Item on an Order, such as 2 × Latte."""

    code: str
    menu_item: MenuItem
    quantity: int

    @property
    def total(self):
        return self.menu_item.price * self.quantity

    def __str__(self):
        return f"{self.quantity} × {self.menu_item.name}"


class Order:
    """A Customer's Order: an aggregate, with the Order as its root.

    Nothing outside changes a line directly. Everything goes through the Order, which keeps these rules
    (its invariants) true:

    - every line has a quantity from 1 to 20
    - a Menu Item is on one line at most: adding it again raises that line's quantity
    - an Order can't be placed until it has a line
    - once it's placed, an Order can't be changed
    - the total is always the sum of the lines
    """

    def __init__(self, number, customer):
        self.number = number
        self.customer = customer
        self.placed = False
        self._lines = {}
        self._events = []

    @property
    def lines(self):
        """The lines, as a tuple: you can read them, but not change them."""
        return tuple(self._lines.values())

    @property
    def total(self):
        return sum((line.total for line in self._lines.values()), Money(0))

    @property
    def drinks(self):
        return sum(line.quantity for line in self._lines.values() if line.menu_item.drink)

    def add(self, code, menu_item, quantity=1):
        """Add some of a Menu Item, or more of one that's already on the Order."""
        self._check_not_placed()
        line = self._lines.get(code)
        new_quantity = quantity + (line.quantity if line else 0)
        if quantity < 1 or new_quantity > MAX_QUANTITY:
            raise OrderError(f"a line can have 1 to {MAX_QUANTITY} of a Menu Item, not {new_quantity}")
        self._lines[code] = OrderLine(code, menu_item, new_quantity)

    def remove(self, code):
        """Take a Menu Item off the Order."""
        self._check_not_placed()
        self._lines.pop(code, None)

    def place(self):
        """Send the Order to the counter, and record that it was placed. After this, it can't change."""
        self._check_not_placed()
        if not self._lines:
            raise OrderError(f"Order {self.number} is empty, so it can't be placed")
        self.placed = True
        self._events.append(
            OrderPlaced(
                order_number=self.number,
                customer=self.customer,
                menu_items=tuple((line.code, line.quantity) for line in self._lines.values()),
                drinks=self.drinks,
                total_pence=self.total.pence,
            )
        )

    def pull_events(self):
        """The domain events this Order has recorded since it was last asked, such as OrderPlaced."""
        events, self._events = self._events, []
        return events

    def _check_not_placed(self):
        if self.placed:
            raise OrderError(f"Order {self.number} has been placed, so it can't be changed")

    def __eq__(self, other):
        return isinstance(other, Order) and self.number == other.number

    def __hash__(self):
        return hash(self.number)
