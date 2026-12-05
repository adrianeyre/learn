from dataclasses import dataclass

from cafe.menu import MENU, check, money
from cafe.messages import OrderPlaced, PlaceOrder


@dataclass
class Order:
    order_id: int
    items: list
    customer: str | None
    total: int


def describe(order):
    who = f" for {order.customer}" if order.customer else ""
    return f"{who}: {', '.join(order.items)} ({money(order.total)})"


class Till:
    """Handles the PlaceOrder command, then announces the new order with an OrderPlaced event."""

    def __init__(self, bus):
        self.bus = bus
        self.orders = {}
        self.down = False
        bus.handle(PlaceOrder, "till", self.place_order)

    def place_order(self, command):
        check(command.items)
        total = sum(MENU[item] for item in command.items)
        order_id = len(self.bus.store.events(OrderPlaced)) + 1  # carries on from the orders in the store
        order = Order(order_id, list(command.items), command.customer, total)
        self.orders[order.order_id] = order
        print(f"till: order {order.order_id}{describe(order)}")
        priced = tuple((item, MENU[item]) for item in order.items)
        event = OrderPlaced(order.order_id, order.customer, priced, order.total)
        print(f"till: published {event}")
        self.bus.publish(event)
        return order

    def find_order(self, order_id):
        """Other parts call this to look up an order's details."""
        if self.down:
            raise RuntimeError(f"till is down, so order {order_id} can't be looked up")
        return self.orders[order_id]
