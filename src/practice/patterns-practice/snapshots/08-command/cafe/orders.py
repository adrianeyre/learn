"""An order: the drinks a customer asks for, any discount, and where the order has got to."""

from cafe.discounts import NoDiscount


class OrderError(Exception):
    """Raised when the till asks an order to do something it can't do right now."""


class Order:
    def __init__(self, number):
        self.number = number
        self.drinks = []
        self.discount = NoDiscount()
        self.status = "placed"

    def add(self, drink):
        if self.status != "placed":
            raise OrderError(f"can't add drinks to an order that is {self.status}")
        self.drinks.append(drink)

    def remove(self, drink):
        self.drinks.remove(drink)

    def subtotal(self):
        return sum(drink.cost() for drink in self.drinks)

    def total(self):
        return self.discount.apply(self.subtotal())

    # The order's journey: placed, brewing, ready, collected (or cancelled before it's ready).
    def start_brewing(self):
        if self.status != "placed":
            raise OrderError(f"can't start brewing an order that is {self.status}")
        self.status = "brewing"

    def mark_ready(self):
        if self.status != "brewing":
            raise OrderError(f"can't mark an order ready when it is {self.status}")
        self.status = "ready"

    def collect(self):
        if self.status != "ready":
            raise OrderError(f"can't collect an order that is {self.status}")
        self.status = "collected"

    def cancel(self):
        if self.status not in ("placed", "brewing"):
            raise OrderError(f"can't cancel an order that is {self.status}")
        self.status = "cancelled"

    def buttons(self):
        """The till buttons to light up for this order."""
        if self.status == "placed":
            return ["start brewing", "cancel"]
        elif self.status == "brewing":
            return ["mark ready", "cancel"]
        elif self.status == "ready":
            return ["collect"]
        else:
            return []
