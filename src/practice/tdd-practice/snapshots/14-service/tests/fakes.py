"""Test doubles shared by the tests."""

from loyalty.card import LoyaltyCard


class InMemoryCardStore:
    """A fake: a working card store that keeps cards in a dictionary, not in a file or a database."""

    def __init__(self):
        self.cards = {}

    def load(self, card_id):
        return self.cards.get(card_id, LoyaltyCard())

    def save(self, card_id, card):
        self.cards[card_id] = card
