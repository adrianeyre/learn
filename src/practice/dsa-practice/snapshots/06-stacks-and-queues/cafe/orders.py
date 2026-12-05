"""Orders, and the queue they wait in at the counter."""

import heapq
from collections import deque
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
        self._orders = deque()  # a double-ended queue: quick to add at one end and take from the other

    def add(self, order):
        self._orders.append(order)

    def next_order(self):
        """Takes the order that has waited longest off the front of the queue."""
        if not self._orders:
            raise IndexError("no orders waiting")
        return self._orders.popleft()

    def __len__(self):
        return len(self._orders)


class RushQueue:
    """Orders waiting at the counter, with rush orders first; otherwise first in, first out."""

    def __init__(self):
        self._heap = []  # a heap: the smallest entry is always at self._heap[0]
        self._arrivals = 0  # breaks ties, so orders of the same kind leave in the order they came

    def add(self, order):
        priority = 0 if order.rush else 1  # 0 comes out first
        heapq.heappush(self._heap, (priority, self._arrivals, order))
        self._arrivals += 1

    def next_order(self):
        if not self._heap:
            raise IndexError("no orders waiting")
        return heapq.heappop(self._heap)[2]

    def __len__(self):
        return len(self._heap)


def repeat_customers(orders):
    """Customers who ordered more than once, in the order they first came in."""
    counts = {}  # customer -> orders; a dict keeps customers in the order they first came in
    for order in orders:  # one pass over the orders: O(n), not O(n²)
        counts[order.customer] = counts.get(order.customer, 0) + 1
    return [customer for customer, count in counts.items() if count > 1]
