"""Records a purchase on a customer's loyalty card at the till."""

FREE_DRINK_MESSAGE = "You've earned a free drink at the Learn Café!"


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
        for _ in range(drinks):
            card.buy_drink()
        self.store.save(card_id, card)
        if card.rewards > rewards_before:
            self.messages.send(card_id, FREE_DRINK_MESSAGE)
        return card
