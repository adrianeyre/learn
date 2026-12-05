"""The Learn Café loyalty card: a stamp for every drink, and a free drink for every 8 stamps."""

from datetime import date, timedelta

STAMPS_PER_FREE_DRINK = 8
STAMPS_EXPIRE_AFTER = timedelta(days=90)
LUCKY_STAMP_CHANCE = 0.1


class NoFreeDrinkError(Exception):
    """Raised when a card has no free drink to redeem."""


def never_lucky():
    """The card's luck unless the till turns lucky stamps on: a roll that never wins."""
    return 1.0


class LoyaltyCard:
    def __init__(self, stamps=0, rewards=0, last_visit=None, clock=date.today, luck=never_lucky):
        self._stamps = stamps
        self.rewards = rewards
        self.last_visit = last_visit
        self.clock = clock  # called to find today's date
        self.luck = luck  # called to roll for a lucky stamp: a number from 0 up to 1

    @property
    def stamps(self):
        """Stamps run out 90 days after the last visit. Free drinks never do."""
        if self.last_visit is not None and self.clock() - self.last_visit > STAMPS_EXPIRE_AFTER:
            return 0
        return self._stamps

    def buy_drink(self):
        self._stamps = self.stamps + 1
        # One drink in ten earns a lucky bonus stamp.
        if self.luck() < LUCKY_STAMP_CHANCE:
            self._stamps += 1
        self.last_visit = self.clock()
        if self._stamps >= STAMPS_PER_FREE_DRINK:
            self._stamps -= STAMPS_PER_FREE_DRINK
            self.rewards += 1

    def buy_drinks(self, count):
        """Stamp a whole round of drinks at once."""
        self._stamps = self.stamps + count
        self.last_visit = self.clock()
        if self._stamps == STAMPS_PER_FREE_DRINK:
            self._stamps = 0
            self.rewards += 1

    def redeem_free_drink(self):
        if self.rewards == 0:
            raise NoFreeDrinkError("this card has no free drinks to redeem")
        self.rewards -= 1
