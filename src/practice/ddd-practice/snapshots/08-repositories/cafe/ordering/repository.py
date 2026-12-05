"""Repositories: where whole Orders are kept, and found again by number."""

from typing import Protocol

from cafe.ordering.order import Order


class OrderNotFound(LookupError):
    """There's no Order with that number."""


class OrderRepository(Protocol):
    """Every Order, as if they were all in one collection.

    The Till asks for whole Orders (aggregates) by number and hands whole Orders back. It never knows how or where
    they're kept: in memory, in a file or in a database.
    """

    def next_number(self) -> int: ...

    def add(self, order: Order) -> None: ...

    def get(self, number: int) -> Order: ...


class InMemoryOrderRepository:
    """An OrderRepository that keeps Orders in a dict, for as long as the program runs."""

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
