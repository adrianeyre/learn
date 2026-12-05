from cafe.menu import money


class Payments:
    """Takes and refunds customers' money."""

    def __init__(self):
        self.taken = {}

    def take(self, order_id, amount):
        self.taken[order_id] = amount
        print(f"payments: took {money(amount)} for order {order_id}")

    def refund(self, order_id):
        amount = self.taken.pop(order_id)
        print(f"payments: refunded {money(amount)} for order {order_id}")
        return amount
