"""The whole café, wired together: Ordering announces each Order, and Loyalty and Supplies react to it.

The Order store and the supplier are passed in, so any adapters that fit the OrderRepository and Supplier ports
will do.
"""

from cafe.loyalty import LoyaltyScheme
from cafe.ordering import OrderPlaced, Till
from cafe.shared import EventBus
from cafe.supplies import CATALOGUE, Stockroom, SuppliesReactions


class Cafe:
    def __init__(self, orders, supplier):
        self.events = EventBus()
        self.till = Till(orders, self.events)
        self.loyalty = LoyaltyScheme()
        self.stockroom = Stockroom()
        self.events.subscribe(OrderPlaced, self.loyalty.when_order_placed)
        self.supplies = SuppliesReactions(self.stockroom, CATALOGUE, supplier)
        self.events.subscribe(OrderPlaced, self.supplies.when_order_placed)

    def place_order(self, customer, menu_items):
        return self.till.place_order(customer, menu_items)
