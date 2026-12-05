"""An order: the drinks a customer asks for, any discount, and where the order has got to."""

from cafe.discounts import NoDiscount
from cafe.order_states import OrderError, Placed

__all__ = ["Order", "OrderError"]


class Order:
    def __init__(self, number):
        self.number = number
        self.drinks = []
        self.discount = NoDiscount()
        self.state = Placed()

    @property
    def status(self):
        return self.state.name

    def add(self, drink):
        self.state.add(self, drink)

    def remove(self, drink):
        self.drinks.remove(drink)

    def subtotal(self):
        return sum(drink.cost() for drink in self.drinks)

    def total(self):
        return self.discount.apply(self.subtotal())

    # The order's journey: each stage decides what happens, so the order just passes the request on.
    def start_brewing(self):
        self.state.start_brewing(self)

    def mark_ready(self):
        self.state.mark_ready(self)

    def collect(self):
        self.state.collect(self)

    def cancel(self):
        self.state.cancel(self)

    def buttons(self):
        """The till buttons to light up for this order."""
        return list(self.state.buttons)
