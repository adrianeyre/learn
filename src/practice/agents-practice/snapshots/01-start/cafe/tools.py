"""The café's tools: what the agent can do. Each has a name, a description and inputs the model reads, and a
function the agent runs when the model asks for it.

They were written in a hurry, to get the agent going.
"""

from collections.abc import Callable
from dataclasses import dataclass

from .shop import MENU, REVIEWS, Shop


@dataclass(frozen=True)
class Tool:
    name: str
    description: str
    parameters: dict  # JSON Schema for the inputs
    run: Callable[..., dict]
    changes_things: bool = False  # does calling it change the café, such as booking a table?


def _schema(**properties) -> dict:
    return {"type": "object", "properties": {name: {"type": kind} for name, kind in properties.items()}}


BAD = {"error": "invalid input"}


def menu(shop: Shop) -> dict:
    return {"items": [{"name": n, "price_pence": p, "allergens": a, "vegan": v} for n, (p, a, v) in MENU.items()]}


def stock(shop: Shop, item: str) -> dict:
    return {"item": item, "left": shop.stock[item]} if item in MENU else BAD


def tables(shop: Shop, action: str, data: str) -> dict:
    parts = [part.strip() for part in data.split(",")]
    try:
        if action == "find":
            table = shop.free_table(int(parts[0]), parts[1])
            return {"table": table} if table else {"error": "No table."}
        if action == "book":
            name, people, time = parts[0], int(parts[1]), parts[2]
            table = shop.free_table(people, time)
            if table is None:
                return {"error": "No table."}
            shop.bookings[(table, time)] = name
            return {"booked": table}
    except (ValueError, IndexError):
        pass
    return BAD


def order(shop: Shop, customer: str, items: dict) -> dict:
    if any(item not in MENU or shop.stock[item] < n for item, n in items.items()):
        return BAD
    placed = shop.new_order(customer, items)
    return {"order_id": placed.id, "total_pence": placed.total_pence}


def reviews(shop: Shop, item: str) -> dict:
    return {"reviews": REVIEWS.get(item, [])}


def refund(shop: Shop, order: str, amount: int) -> dict:
    if order not in shop.orders:
        return BAD
    shop.orders[order].refunded_pence += amount
    return {"refunded": amount}


TOOLS = [
    Tool("menu", "Menu.", _schema(), menu),
    Tool("stock", "Stock.", _schema(item="string"), stock),
    Tool("tables", "Tables. action is find or book.", _schema(action="string", data="string"), tables, True),
    Tool("order", "Order.", _schema(customer="string", items="object"), order, True),
    Tool("reviews", "Reviews.", _schema(item="string"), reviews),
    Tool("refund", "Refund.", _schema(order="string", amount="integer"), refund, True),
]
BY_NAME = {tool.name: tool for tool in TOOLS}
NAMES = [tool.name for tool in TOOLS]


def definitions(names: list[str]) -> list[dict]:
    """The tools in the shape chat APIs expect, for the model to read."""
    return [
        {"type": "function", "function": {"name": t.name, "description": t.description, "parameters": t.parameters}}
        for t in (BY_NAME[name] for name in names)
    ]


def run(shop: Shop, name: str, args: dict) -> dict:
    try:
        return BY_NAME[name].run(shop, **args)
    except (TypeError, KeyError, AttributeError):
        return BAD
