"""Customers' loyalty cards: Stamps and Free Drinks."""

STAMPS_PER_FREE_DRINK = 8


class LoyaltyScheme:
    def __init__(self):
        self.stamps = {}
        self.free_drinks = {}

    def add_stamps(self, customer, drinks):
        """One Stamp for every drink. Every 8 Stamps become a Free Drink."""
        for _ in range(drinks):
            self.stamps[customer] = self.stamps.get(customer, 0) + 1
            if self.stamps[customer] == STAMPS_PER_FREE_DRINK:
                self.stamps[customer] = 0
                self.free_drinks[customer] = self.free_drinks.get(customer, 0) + 1
