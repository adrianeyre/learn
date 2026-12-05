"""The stages of an order's journey, one class each. Each stage knows what can happen next."""


class OrderError(Exception):
    """Raised when the till asks an order to do something it can't do right now."""


class OrderState:
    """A stage in an order's journey. Nothing is allowed unless a stage says so."""

    name = "unknown"
    buttons = []

    def add(self, order, drink):
        raise OrderError(f"can't add drinks to an order that is {self.name}")

    def start_brewing(self, order):
        raise OrderError(f"can't start brewing an order that is {self.name}")

    def mark_ready(self, order):
        raise OrderError(f"can't mark an order ready when it is {self.name}")

    def collect(self, order):
        raise OrderError(f"can't collect an order that is {self.name}")

    def cancel(self, order):
        raise OrderError(f"can't cancel an order that is {self.name}")


class Placed(OrderState):
    name = "placed"
    buttons = ["start brewing", "cancel"]

    def add(self, order, drink):
        order.drinks.append(drink)

    def start_brewing(self, order):
        order.state = Brewing()

    def cancel(self, order):
        order.state = Cancelled()


class Brewing(OrderState):
    name = "brewing"
    buttons = ["mark ready", "cancel"]

    def mark_ready(self, order):
        order.state = Ready()

    def cancel(self, order):
        order.state = Cancelled()


class Ready(OrderState):
    name = "ready"
    buttons = ["collect"]

    def collect(self, order):
        order.state = Collected()


class Collected(OrderState):
    name = "collected"


class Cancelled(OrderState):
    name = "cancelled"
