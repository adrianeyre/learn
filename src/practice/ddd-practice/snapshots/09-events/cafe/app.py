"""The whole café: Ordering announces each Order, and Loyalty and Supplies react to it."""

from cafe.loyalty import LoyaltyScheme
from cafe.ordering import InMemoryOrderRepository, OrderPlaced, Till
from cafe.shared import EventBus
from cafe.supplies import CATALOGUE, Stockroom, SuppliesReactions


class Cafe:
    def __init__(self):
        self.events = EventBus()
        self.till = Till(InMemoryOrderRepository(), self.events)
        self.loyalty = LoyaltyScheme()
        self.stockroom = Stockroom()
        self.events.subscribe(OrderPlaced, self.loyalty.when_order_placed)
        self.events.subscribe(OrderPlaced, SuppliesReactions(self.stockroom, CATALOGUE).when_order_placed)

    def place_order(self, customer, menu_items):
        return self.till.place_order(customer, menu_items)
