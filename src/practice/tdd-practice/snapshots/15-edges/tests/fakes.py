"""Test doubles shared by the tests."""

from datetime import timedelta

from loyalty.card import LoyaltyCard


class InMemoryCardStore:
    """A fake: a working card store that keeps cards in a dictionary, not in a file or a database."""

    def __init__(self):
        self.cards = {}

    def load(self, card_id):
        return self.cards.get(card_id, LoyaltyCard())

    def save(self, card_id, card):
        self.cards[card_id] = card


class FakeClock:
    """A fake clock: a test sets the date and moves it on, instead of waiting for real days to pass."""

    def __init__(self, today):
        self.today = today

    def __call__(self):
        return self.today

    def advance(self, days):
        self.today += timedelta(days=days)
