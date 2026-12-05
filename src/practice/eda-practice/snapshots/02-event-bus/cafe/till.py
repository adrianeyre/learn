from dataclasses import dataclass

from cafe.events import OrderPlaced
from cafe.menu import MENU, check, money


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
    """Takes orders, then announces each one on the bus. It doesn't know who is listening."""

    def __init__(self, bus):
        self.bus = bus
        self.orders = {}
        self.down = False

    def place_order(self, items, customer=None):
        check(items)
        order = Order(len(self.orders) + 1, list(items), customer, sum(MENU[item] for item in items))
        self.orders[order.order_id] = order
        print(f"till: order {order.order_id}{describe(order)}")
        event = OrderPlaced(order.order_id)
        print(f"till: published {event}")
        self.bus.publish(event)
        return order

    def find_order(self, order_id):
        """Other parts call this to look up an order's details."""
        if self.down:
            raise RuntimeError(f"till is down, so order {order_id} can't be looked up")
        return self.orders[order_id]
