"""Test doubles that plug into the café's ports."""

from cafe.supplies import Confirmation, Status


class FakeSupplier:
    """A Supplier that confirms every Purchase Order, and remembers what it was sent."""

    def __init__(self):
        self.sent = []

    def send(self, purchase_order):
        self.sent.append(purchase_order)
        return Confirmation(f"FAKE-{len(self.sent)}", Status.CONFIRMED)
