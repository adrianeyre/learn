"""Sample data for timing with `python -m timeit`, and for the tests.

Every function uses a fixed random seed, so it makes exactly the same data every time, on every computer.
"""

import random

from cafe.menu import MENU
from cafe.orders import Order
from cafe.receipts import Receipt
from cafe.routes import build_map


def member_cards(count):
    """Loyalty card numbers LC-00000, LC-00001, ... (already in sorted order)."""
    return [f"LC-{n:05d}" for n in range(count)]


def orders(count):
    """`count` orders from about count / 2 different customers, 1 to 3 items each, about 1 in 10 a rush."""
    rng = random.Random(2026)
    names = [item.name for item in MENU]
    customers = max(1, count // 2)
    return [
        Order(
            number=n,
            customer=f"C{rng.randrange(customers):05d}",
            items=tuple(rng.sample(names, rng.randint(1, 3))),
            rush=rng.random() < 0.1,
        )
        for n in range(1, count + 1)
    ]


def totals(count):
    """`count` order totals in pence, in no particular order (with plenty of repeats)."""
    rng = random.Random(7)
    return [rng.randrange(180, 2000, 10) for _ in range(count)]


def receipts(count):
    """`count` receipts in the order printed: numbers go up from 1001, with gaps where a receipt was voided."""
    rng = random.Random(11)
    result = []
    number = 1000
    for _ in range(count):
        number += rng.randint(1, 3)
        result.append(Receipt(number, f"C{rng.randrange(max(1, count // 4)):05d}", rng.randrange(180, 2000, 10)))
    return result


def loyalty_points(count, in_order=False):
    """`count` (card, points) pairs with points 0, 10, 20, ... shuffled, or lowest first if in_order."""
    points = list(range(0, 10 * count, 10))
    if not in_order:
        random.Random(8).shuffle(points)
    return [(f"LC-{n:05d}", p) for n, p in enumerate(points)]


def grid_map(size):
    """A made-up town of size x size stops in a grid, each street 1 to 9 minutes: for timing route-finding."""
    rng = random.Random(9)
    streets = []
    for row in range(size):
        for col in range(size):
            if col + 1 < size:
                streets.append(((row, col), (row, col + 1), rng.randint(1, 9)))
            if row + 1 < size:
                streets.append(((row, col), (row + 1, col), rng.randint(1, 9)))
    return build_map(streets)


def deep_menu(levels):
    """A silly menu nested `levels` groups deep, with one item at the bottom: for testing recursion limits."""
    node = {"Espresso": 250}
    for level in range(levels, 0, -1):
        node = {f"Level {level}": node}
    return node
