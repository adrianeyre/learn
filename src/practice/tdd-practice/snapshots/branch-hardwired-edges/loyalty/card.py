"""The Learn Café loyalty card: a stamp for every drink, and a free drink for every 8 stamps."""

import random
from datetime import date, timedelta

STAMPS_PER_FREE_DRINK = 8
STAMPS_EXPIRE_AFTER = timedelta(days=90)
LUCKY_STAMP_CHANCE = 0.1


class NoFreeDrinkError(Exception):
    """Raised when a card has no free drink to redeem."""


class LoyaltyCard:
    def __init__(self):
        self.stamps = 0
        self.rewards = 0
        self.last_visit = None

    def buy_drink(self):
        # Stamps run out 90 days after the last visit.
        if self.last_visit is not None and date.today() - self.last_visit > STAMPS_EXPIRE_AFTER:
            self.stamps = 0
        self.stamps += 1
        # One drink in ten earns a lucky bonus stamp.
        if random.random() < LUCKY_STAMP_CHANCE:
            self.stamps += 1
        self.last_visit = date.today()
        if self.stamps >= STAMPS_PER_FREE_DRINK:
            self.stamps -= STAMPS_PER_FREE_DRINK
            self.rewards += 1

    def redeem_free_drink(self):
        if self.rewards == 0:
            raise NoFreeDrinkError("this card has no free drinks to redeem")
        self.rewards -= 1
