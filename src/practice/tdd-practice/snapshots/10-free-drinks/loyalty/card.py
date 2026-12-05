"""The Learn Café loyalty card: a stamp for every drink, and a free drink for every 8 stamps."""

STAMPS_PER_FREE_DRINK = 8


class LoyaltyCard:
    def __init__(self):
        self.stamps = 0
        self.rewards = 0

    def buy_drink(self):
        self.stamps += 1
        if self.stamps == STAMPS_PER_FREE_DRINK:
            self.stamps = 0
            self.rewards += 1
