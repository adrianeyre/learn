from dataclasses import dataclass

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
    """Takes orders. It calls the kitchen, stock room and loyalty scheme itself, and waits for each one."""

    def __init__(self, kitchen, stock, loyalty):
        self.kitchen = kitchen
        self.stock = stock
        self.loyalty = loyalty
        self.orders = {}

    def place_order(self, items, customer=None):
        check(items)
        order = Order(len(self.orders) + 1, list(items), customer, sum(MENU[item] for item in items))
        self.orders[order.order_id] = order
        print(f"till: order {order.order_id}{describe(order)}")
        print("till: calling the kitchen and waiting")
        self.kitchen.make(order)
        print("till: calling the stock room and waiting")
        self.stock.use(order)
        print("till: calling loyalty and waiting")
        self.loyalty.add_points(order)
        print(f"till: order {order.order_id} done")
        return order
