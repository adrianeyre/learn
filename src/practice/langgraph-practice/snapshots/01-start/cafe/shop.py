"""The Learn Café itself: its menu, stock, tables, orders and till. Plain Python, with no LangGraph in it.

`current` is the shop everything uses. It starts each run fresh and in memory, so a command prints the same thing every
time. Commands that carry on from one run to the next (from Lesson 5) call `open_saved()` first, which keeps the shop in
var/shop.json. `python -m cafe reset` deletes var/ and starts the day again.
"""

import json
import threading
from pathlib import Path

VAR = Path("var")

MENU = {  # item: price in pence
    "flat white": 320,
    "tea": 220,
    "hot chocolate": 300,
    "cheese toastie": 550,
    "tomato soup": 480,
    "lemon cake": 350,
    "scone": 290,
    "vegan brownie": 330,
}
STOCK = {
    "flat white": 40,
    "tea": 50,
    "hot chocolate": 12,
    "cheese toastie": 10,
    "tomato soup": 4,
    "lemon cake": 3,
    "scone": 0,
    "vegan brownie": 9,
}
TABLES = {"T1": 2, "T2": 2, "T3": 4, "T4": 4, "T5": 6, "T6": 8}  # table: seats
ORDERS = {
    "O-1001": {"customer": "Sam", "items": {"flat white": 1}, "total": 320, "refunded": 0},
    "O-1042": {"customer": "Priya", "items": {"cheese toastie": 4, "hot chocolate": 4}, "total": 3400, "refunded": 0},
}


class ShopError(Exception):
    """The café can't do that. The message says why, in words a model or a person can act on."""


def pounds(pence: int) -> str:
    return f"£{pence / 100:.2f}"


class Shop:
    """The café's day so far. With a path, every change is saved to that file."""

    def __init__(self, path: Path | None = None) -> None:
        self.path = path
        self.lock = threading.RLock()
        self.stock = dict(STOCK)
        self.orders = json.loads(json.dumps(ORDERS))
        self.bookings = {"T3 19:00": "Lee"}  # "table time": who for
        self.requests: dict[str, str] = {}  # request id: the order it placed
        self.till: list[str] = []  # everything that really happened, oldest first
        if path and path.exists():
            self.__dict__.update(json.loads(path.read_text(encoding="utf-8")))

    def save(self) -> None:
        if self.path:
            self.path.parent.mkdir(exist_ok=True)
            data = {k: self.__dict__[k] for k in ("stock", "orders", "bookings", "requests", "till")}
            self.path.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")

    def log(self, line: str) -> None:
        """Write a line on the till roll. Every side effect ends up here, so you can count them."""
        with self.lock:
            self.till.append(line)
            self.save()

    def left(self, item: str) -> int:
        if item not in self.stock:
            raise ShopError(f"we don't sell {item!r}. We sell: {', '.join(MENU)}.")
        return self.stock[item]

    def free_table(self, people: int, time: str) -> str | None:
        """The smallest free table with enough seats."""
        for table, seats in sorted(TABLES.items(), key=lambda t: (t[1], t[0])):
            if seats >= people and f"{table} {time}" not in self.bookings:
                return table
        return None

    def book(self, table: str, time: str, name: str) -> None:
        with self.lock:
            if f"{table} {time}" in self.bookings:
                raise ShopError(f"{table} is already booked at {time}.")
            self.bookings[f"{table} {time}"] = name
            self.log(f"booked {table} at {time} for {name}")

    def place_order(self, customer: str, items: dict[str, int], request_id: str | None = None) -> str:
        """Place an order and return its id. The same request_id never orders twice: it returns the first order."""
        with self.lock:
            if request_id and request_id in self.requests:
                return self.requests[request_id]
            for item, quantity in items.items():
                if self.left(item) < quantity:
                    raise ShopError(f"only {self.left(item)} × {item} left.")
            order_id = f"O-{1101 + sum(o not in ORDERS for o in self.orders)}"
            total = sum(MENU[item] * quantity for item, quantity in items.items())
            self.orders[order_id] = {"customer": customer, "items": items, "total": total, "refunded": 0}
            for item, quantity in items.items():
                self.stock[item] -= quantity
            if request_id:
                self.requests[request_id] = order_id
            what = ", ".join(f"{quantity} × {item}" for item, quantity in items.items())
            self.log(f"order {order_id} for {customer}: {what}, {pounds(total)}")
            return order_id

    def order(self, order_id: str) -> dict:
        if order_id not in self.orders:
            raise ShopError(f"there's no order {order_id}.")
        return self.orders[order_id]

    def refund(self, order_id: str, pence: int) -> None:
        with self.lock:
            order = self.order(order_id)
            if pence > order["total"] - order["refunded"]:
                raise ShopError(f"{order_id} has only {pounds(order['total'] - order['refunded'])} left to refund.")
            order["refunded"] += pence
            self.log(f"refunded {pounds(pence)} on {order_id}")


current = Shop()


def open_saved() -> Shop:
    """Use the shop kept in var/shop.json from now on, so changes last between runs."""
    global current
    current = Shop(VAR / "shop.json")
    return current
