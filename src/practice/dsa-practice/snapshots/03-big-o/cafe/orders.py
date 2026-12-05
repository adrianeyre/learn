"""Orders, and the queue they wait in at the counter."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Order:
    number: int
    customer: str  # a customer id, such as "C00042"
    items: tuple[str, ...]
    rush: bool = False  # a rush order jumps the queue


class OrderQueue:
    """Orders waiting at the counter: first in, first out."""

    def __init__(self):
        self._orders = []

    def add(self, order):
        self._orders.append(order)

    def next_order(self):
        """Takes the order that has waited longest off the front of the queue."""
        if not self._orders:
            raise IndexError("no orders waiting")
        return self._orders.pop(0)

    def __len__(self):
        return len(self._orders)


class RushQueue:
    """Orders waiting at the counter, with rush orders first; otherwise first in, first out."""

    def add(self, order):
        raise NotImplementedError("Lesson 5 builds this: see README.md")

    def next_order(self):
        raise NotImplementedError("Lesson 5 builds this: see README.md")

    def __len__(self):
        raise NotImplementedError("Lesson 5 builds this: see README.md")


def repeat_customers(orders):
    """Customers who ordered more than once, in the order they first came in."""
    counts = {}  # customer -> orders; a dict keeps customers in the order they first came in
    for order in orders:  # one pass over the orders: O(n), not O(n²)
        counts[order.customer] = counts.get(order.customer, 0) + 1
    return [customer for customer, count in counts.items() if count > 1]
