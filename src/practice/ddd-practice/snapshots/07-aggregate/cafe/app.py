"""The whole café: one Order at the counter also updates Loyalty and Supplies."""

from cafe.loyalty import LoyaltyScheme
from cafe.ordering import Till
from cafe.supplies import Stockroom


class Cafe:
    def __init__(self):
        self.till = Till()
        self.loyalty = LoyaltyScheme()
        self.stockroom = Stockroom()

    def place_order(self, customer, menu_items):
        order = self.till.place_order(customer, menu_items)
        self.loyalty.add_stamps(customer, order.drinks)
        self.stockroom.use({line.code: line.quantity for line in order.lines})
        return order
