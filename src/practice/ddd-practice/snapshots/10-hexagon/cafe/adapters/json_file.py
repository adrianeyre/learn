"""A driven adapter: Orders kept in a JSON file, so they're still there next time."""

import json
from pathlib import Path

from cafe.ordering import MenuItem, Money, Order, OrderNotFound


class JsonFileOrderRepository:
    def __init__(self, path):
        self.path = Path(path)

    def next_number(self):
        return len(self._load()) + 1

    def add(self, order):
        saved = self._load()
        saved[str(order.number)] = {
            "customer": order.customer,
            "lines": [
                {
                    "code": line.code,
                    "name": line.menu_item.name,
                    "price_pence": line.menu_item.price.pence,
                    "drink": line.menu_item.drink,
                    "quantity": line.quantity,
                }
                for line in order.lines
            ],
        }
        self.path.write_text(json.dumps(saved, indent=2) + "\n", encoding="utf-8")

    def get(self, number):
        saved = self._load().get(str(number))
        if saved is None:
            raise OrderNotFound(f"there's no Order {number}")
        order = Order(number, saved["customer"])
        for line in saved["lines"]:
            menu_item = MenuItem(line["name"], Money(line["price_pence"]), line["drink"])
            order.add(line["code"], menu_item, line["quantity"])
        order.place()
        order.pull_events()  # it was placed long ago: nothing new has happened
        return order

    def _load(self):
        if not self.path.exists():
            return {}
        return json.loads(self.path.read_text(encoding="utf-8"))
