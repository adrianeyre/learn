"""A driven adapter: Orders kept in memory, for as long as the program runs. Ideal for tests."""

from cafe.ordering import OrderNotFound


class InMemoryOrderRepository:
    def __init__(self):
        self._orders = {}

    def next_number(self):
        return len(self._orders) + 1

    def add(self, order):
        self._orders[order.number] = order

    def get(self, number):
        try:
            return self._orders[number]
        except KeyError:
            raise OrderNotFound(f"there's no Order {number}") from None
