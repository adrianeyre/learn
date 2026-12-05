"""The real devices on the café till. They only work on the till itself, not on your laptop or in tests."""


class CardReader:
    """The contactless reader a customer taps their loyalty card on."""

    def read_card_id(self):
        raise RuntimeError("no card reader connected")


class TextMessages:
    """Sends a text message to the phone linked to a loyalty card. Every text costs the café 4p."""

    def send(self, card_id, message):
        raise RuntimeError("no text message account set up")
