"""The till screen: what the barista sees after a customer taps their loyalty card."""

from loyalty.card import STAMPS_PER_FREE_DRINK


class Till:
    def __init__(self, service):
        self.service = service

    def sell(self, drinks):
        """Record the drinks on the tapped card, and return the lines to show on the screen."""
        purchase = self.service.record_purchase(drinks)
        screen = [f"Stamps: {purchase.stamps} of {STAMPS_PER_FREE_DRINK}", f"Free drinks: {purchase.free_drinks}"]
        if purchase.earned_free_drink:
            screen.append("Free drink earned!")
        return screen
