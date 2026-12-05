"""The Till: Customers place Orders here."""

from cafe.ordering.menu import MENU
from cafe.ordering.order import Order


class Till:
    def __init__(self):
        self.orders = []

    def place_order(self, customer, menu_items):
        """Place a Customer's Order for some Menu Items."""
        order = Order(len(self.orders) + 1, customer)
        for code in menu_items:
            order.add(code, MENU[code])
        order.place()
        self.orders.append(order)
        return order
