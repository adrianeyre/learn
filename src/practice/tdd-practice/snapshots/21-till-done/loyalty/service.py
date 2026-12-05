"""Records a purchase on a customer's loyalty card at the till."""

from dataclasses import dataclass

FREE_DRINK_MESSAGE = "You've earned a free drink at the Learn Café!"


@dataclass(frozen=True)
class Purchase:
    """What the till screen shows after a purchase."""

    stamps: int
    free_drinks: int
    earned_free_drink: bool


class LoyaltyService:
    def __init__(self, reader, store, messages):
        self.reader = reader
        self.store = store
        self.messages = messages

    def record_purchase(self, drinks):
        """Stamp the tapped card once for each drink, and text the customer if they earn a free drink."""
        card_id = self.reader.read_card_id()
        card = self.store.load(card_id)
        rewards_before = card.rewards
        card.buy_drinks(drinks)
        self.store.save(card_id, card)
        if card.rewards > rewards_before:
            self.messages.send(card_id, FREE_DRINK_MESSAGE)
        return Purchase(card.stamps, card.rewards, earned_free_drink=card.rewards > rewards_before)
