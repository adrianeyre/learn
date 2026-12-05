"""Ordering's ports: the sockets in the side of the hexagon that adapters plug into."""

from typing import Protocol

from cafe.ordering.order import Order


class OrderNotFound(LookupError):
    """There's no Order with that number."""


class OrderRepository(Protocol):
    """A driven port: every Order, as if they were all in one collection.

    The Till asks for whole Orders (aggregates) by number and hands whole Orders back. Adapters outside the hexagon,
    in cafe/adapters/, decide how and where they're kept: in memory, in a JSON file or in a database.
    """

    def next_number(self) -> int: ...

    def add(self, order: Order) -> None: ...

    def get(self, number: int) -> Order: ...
