"""Customers' loyalty cards: Stamps and Free Drinks."""

STAMPS_PER_FREE_DRINK = 8


class LoyaltyCard:
    """A Customer's loyalty card. An entity: it's known by its number, such as C42, however many Stamps it has."""

    def __init__(self, number, stamps=0, free_drinks=0):
        self.number = number
        self.stamps = stamps
        self.free_drinks = free_drinks

    def add_stamp(self):
        """One more Stamp. Every 8 Stamps become a Free Drink."""
        self.stamps += 1
        if self.stamps == STAMPS_PER_FREE_DRINK:
            self.stamps = 0
            self.free_drinks += 1

    def __eq__(self, other):
        return isinstance(other, LoyaltyCard) and self.number == other.number

    def __hash__(self):
        return hash(self.number)

    def __repr__(self):
        return f"LoyaltyCard({self.number!r}, stamps={self.stamps}, free_drinks={self.free_drinks})"


class LoyaltyScheme:
    def __init__(self):
        self.cards = {}

    def card(self, customer):
        """A Customer's loyalty card, starting a new one the first time."""
        return self.cards.setdefault(customer, LoyaltyCard(customer))

    def add_stamps(self, customer, drinks):
        """One Stamp for every drink."""
        for _ in range(drinks):
            self.card(customer).add_stamp()

    def when_order_placed(self, event):
        """Loyalty's reaction to an OrderPlaced event: a Stamp for every drink in it."""
        self.add_stamps(event.customer, event.drinks)
