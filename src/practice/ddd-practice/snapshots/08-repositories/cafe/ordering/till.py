"""The Till: Customers place Orders here."""

from cafe.ordering.menu import MENU
from cafe.ordering.order import Order


class Till:
    def __init__(self, orders):
        """`orders` is an OrderRepository: where placed Orders are kept."""
        self.orders = orders

    def place_order(self, customer, menu_items):
        """Place a Customer's Order for some Menu Items."""
        order = Order(self.orders.next_number(), customer)
        for code in menu_items:
            order.add(code, MENU[code])
        order.place()
        self.orders.add(order)
        return order
