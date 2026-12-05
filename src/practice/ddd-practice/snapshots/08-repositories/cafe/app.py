"""The whole café: one Order at the counter also updates Loyalty and Supplies."""

from cafe.loyalty import LoyaltyScheme
from cafe.ordering import InMemoryOrderRepository, Till
from cafe.supplies import CATALOGUE, Stockroom, plan_restock


class Cafe:
    def __init__(self):
        self.till = Till(InMemoryOrderRepository())
        self.loyalty = LoyaltyScheme()
        self.stockroom = Stockroom()

    def place_order(self, customer, menu_items):
        order = self.till.place_order(customer, menu_items)
        self.loyalty.add_stamps(customer, order.drinks)
        self.stockroom.use({line.code: line.quantity for line in order.lines})
        for purchase_order in plan_restock(self.stockroom, CATALOGUE):
            self.stockroom.record(purchase_order)
        return order
