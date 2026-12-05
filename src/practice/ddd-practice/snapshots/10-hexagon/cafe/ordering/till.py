"""The Till: Customers place Orders here. Its place_order is a driving port: what the outside asks the café to do."""

from cafe.ordering.menu import MENU
from cafe.ordering.order import Order


class Till:
    def __init__(self, orders, events):
        """`orders` plugs into the OrderRepository port. `events` is the café's EventBus."""
        self.orders = orders
        self.events = events

    def place_order(self, customer, menu_items):
        """Place a Customer's Order for some Menu Items, then tell the rest of the café it happened."""
        order = Order(self.orders.next_number(), customer)
        for code in menu_items:
            order.add(code, MENU[code])
        order.place()
        self.orders.add(order)
        for event in order.pull_events():
            self.events.publish(event)
        return order
