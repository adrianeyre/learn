"""Loyalty's rules: one stamp per drink, and every 8 stamps become a free drink."""

from dataclasses import dataclass

from cafe.loyalty.store import CardStore

STAMPS_FOR_A_FREE_DRINK = 8


@dataclass
class LoyaltyCard:
    customer: str
    stamps: int = 0
    free_drinks: int = 0

    def add_stamps(self, count):
        self.stamps += count
        self.free_drinks += self.stamps // STAMPS_FOR_A_FREE_DRINK
        self.stamps %= STAMPS_FOR_A_FREE_DRINK


class Loyalty:
    def __init__(self, db):
        self.cards = CardStore(db)

    def card(self, customer):
        row = self.cards.get(customer)
        card = LoyaltyCard(customer, row["stamps"], row["free_drinks"]) if row else LoyaltyCard(customer)
        return {"customer": card.customer, "stamps": card.stamps, "free_drinks": card.free_drinks}

    def menu_item_changed(self, item_id, kind):
        """Ordering's menu changed: keep Loyalty's copy of which items are drinks in step."""
        self.cards.save_menu_item(item_id, kind == "drink")

    def add_stamps(self, customer, order_id, item_ids):
        """Called when an order is placed. Returns the customer's card after the new stamps.

        Safe to call more than once for the same order (it's idempotent): a retry never adds the stamps twice."""
        if self.cards.already_stamped(order_id):
            return self.card(customer)
        self.cards.mark_stamped(order_id)
        card = LoyaltyCard(**self.card(customer))
        card.add_stamps(self.cards.count_drinks(item_ids))
        self.cards.save(card.customer, card.stamps, card.free_drinks)
        return self.card(customer)
