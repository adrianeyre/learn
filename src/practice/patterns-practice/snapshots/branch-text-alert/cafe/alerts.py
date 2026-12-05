"""Text alerts: a text message to the customer's phone when their order is ready."""


class TextAlert:
    def __init__(self, phone):
        self.phone = phone
        self.sent = []

    def order_ready(self, number):
        message = f"Text to {self.phone}: your order {number} is ready"
        self.sent.append(message)
        print(message)
