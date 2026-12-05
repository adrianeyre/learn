"""The café's tools: what the agent can do. Each has a name, a description and inputs the model reads, and a
function the agent runs when the model asks for it.

Good tools are small and narrow, say exactly what they do, and return errors that tell the model how to recover.
Tools that change things are safe to call twice, and refunds need a person's approval.
"""

import re
from collections.abc import Callable
from dataclasses import dataclass

from .shop import CLOSE, MENU, OPEN, REVIEWS, TABLES, Shop


@dataclass(frozen=True)
class Tool:
    name: str
    description: str
    parameters: dict  # JSON Schema for the inputs
    run: Callable[..., dict]
    changes_things: bool = False  # does calling it change the café, such as booking a table?
    needs_approval: bool = False  # must a person say yes first?
    untrusted: bool = False  # does it return text written by people outside the café?
    ms: int = 20  # how long it takes, in the café's simulated time


def _schema(required: list[str] | None = None, **properties) -> dict:
    return {"type": "object", "properties": properties, "required": required or [], "additionalProperties": False}


TIME = re.compile(r"^([01]\d|2[0-3]):[0-5]\d$")


def _check_time(time: str) -> dict | None:
    if not TIME.match(str(time)):
        return {"error": f"time must be 24-hour HH:MM, such as 19:30; you sent {time!r}"}
    if not OPEN <= time <= CLOSE:
        return {"error": f"the café is open from {OPEN} to {CLOSE}; {time} is outside those hours"}
    return None


def _unknown_item(item: str) -> dict:
    return {"error": f"{item!r} isn't on the menu. Menu items: {', '.join(MENU)}"}


def get_menu(shop: Shop) -> dict:
    return {
        "items": [
            {"name": name, "price_pence": price, "allergens": allergens, "vegan": vegan}
            for name, (price, allergens, vegan) in MENU.items()
        ]
    }


def check_stock(shop: Shop, item: str) -> dict:
    if item not in MENU:
        return _unknown_item(item)
    return {"item": item, "left": shop.stock[item]}


def list_stock(shop: Shop) -> dict:
    return {"stock": dict(shop.stock)}


def find_table(shop: Shop, people: int, time: str) -> dict:
    if problem := _check_time(time):
        return problem
    biggest = max(TABLES.values())
    if people > biggest:
        return {
            "error": f"no table seats {people}: the biggest seats {biggest}. Don't try other times. Ask the "
            "customer to phone the café on 01632 960123 to arrange a big group"
        }
    if table := shop.free_table(people, time):
        return {"table": table, "seats": TABLES[table], "time": time}
    return {"error": f"every table for {people} is booked at {time}. Try 30 minutes earlier or later"}


def book_table(shop: Shop, name: str, people: int, time: str) -> dict:
    found = find_table(shop, people, time)
    if "error" in found:
        return found
    shop.bookings[(found["table"], time)] = name
    return {"booked": found["table"], "name": name, "people": people, "time": time}


def place_order(shop: Shop, customer: str, items: dict, request_id: str) -> dict:
    if request_id in shop.requests:  # a retry of an order we've already placed: don't place it twice
        order = shop.orders[shop.requests[request_id]]
        return {"order_id": order.id, "total_pence": order.total_pence, "already_placed": True}
    for item, quantity in items.items():
        if item not in MENU:
            return _unknown_item(item)
        if shop.stock[item] < quantity:
            return {"error": f"only {shop.stock[item]} {item} left; you asked for {quantity}"}
    order = shop.new_order(customer, items)
    shop.requests[request_id] = order.id
    return {"order_id": order.id, "total_pence": order.total_pence}


def read_reviews(shop: Shop, item: str) -> dict:
    if item not in MENU:
        return _unknown_item(item)
    return {"item": item, "reviews": REVIEWS.get(item, [])}


def issue_refund(shop: Shop, order_id: str, amount_pence: int, reason: str) -> dict:
    order = shop.orders.get(order_id)
    if order is None:
        return {"error": f"there's no order {order_id}. Order ids look like O-1001"}
    left = order.total_pence - order.refunded_pence
    if amount_pence > left:
        return {"error": f"order {order_id} has only {left} pence left to refund"}
    order.refunded_pence += amount_pence
    return {"refunded_pence": amount_pence, "order_id": order_id, "reason": reason}


def reorder_stock(shop: Shop, item: str, quantity: int) -> dict:
    if item not in MENU:
        return _unknown_item(item)
    shop.reorders.append((item, quantity))
    return {"item": item, "quantity": quantity, "arrives": "tomorrow at 07:00"}


ITEM = {"type": "string", "description": "a menu item's name, such as 'lemon cake'"}
PEOPLE = {"type": "integer", "description": "how many people, such as 4"}
TIME_OF_DAY = {"type": "string", "description": "a time today, 24-hour HH:MM, such as 19:30"}

TOOLS = [
    Tool(
        "get_menu",
        "List everything on the menu with its price in pence, its allergens and whether it is vegan. Use it for "
        "any question about prices, ingredients, allergens or vegan food.",
        _schema(),
        get_menu,
        ms=15,
    ),
    Tool(
        "check_stock",
        "How many of one menu item are left today.",
        _schema(["item"], item=ITEM),
        check_stock,
        ms=15,
    ),
    Tool(
        "list_stock",
        "How many of every menu item are left today.",
        _schema(),
        list_stock,
        ms=15,
    ),
    Tool(
        "find_table",
        "Find a free table for a group at a time today. Only looks: it doesn't book anything.",
        _schema(["people", "time"], people=PEOPLE, time=TIME_OF_DAY),
        find_table,
        ms=30,
    ),
    Tool(
        "book_table",
        "Book a table for a group at a time today, in a customer's name. Books it straight away.",
        _schema(["name", "people", "time"], name={"type": "string"}, people=PEOPLE, time=TIME_OF_DAY),
        book_table,
        changes_things=True,
        ms=40,
    ),
    Tool(
        "place_order",
        "Place an order for a customer. Make up a new request_id for each order, such as 'sam-0815', and send the "
        "same request_id again if you retry, so the order is never placed twice.",
        _schema(
            ["customer", "items", "request_id"],
            customer={"type": "string", "description": "the customer's name or id"},
            items={"type": "object", "description": "menu item → how many, such as {'flat white': 2}"},
            request_id={"type": "string"},
        ),
        place_order,
        changes_things=True,
        ms=60,
    ),
    Tool(
        "read_reviews",
        "Read what customers have written about a menu item.",
        _schema(["item"], item=ITEM),
        read_reviews,
        untrusted=True,
        ms=25,
    ),
    Tool(
        "issue_refund",
        "Refund money to the card that paid for an order. A member of staff must approve it first.",
        _schema(
            ["order_id", "amount_pence", "reason"],
            order_id={"type": "string", "description": "such as O-1001"},
            amount_pence={"type": "integer"},
            reason={"type": "string"},
        ),
        issue_refund,
        changes_things=True,
        needs_approval=True,
        ms=80,
    ),
    Tool(
        "reorder_stock",
        "Order more of a menu item from the supplier, for delivery tomorrow morning.",
        _schema(["item", "quantity"], item=ITEM, quantity={"type": "integer"}),
        reorder_stock,
        changes_things=True,
        ms=50,
    ),
]
BY_NAME = {tool.name: tool for tool in TOOLS}

# Least privilege: each agent gets only the tools its job needs.
ROLES = {
    "customer": ["get_menu", "check_stock", "find_table", "book_table", "place_order", "read_reviews"],
    "staff": [tool.name for tool in TOOLS],
}


def definitions_of(chosen) -> list[dict]:
    """Tools in the shape chat APIs expect, for the model to read."""
    return [
        {"type": "function", "function": {"name": t.name, "description": t.description, "parameters": t.parameters}}
        for t in chosen
    ]


def definitions(names: list[str]) -> list[dict]:
    return definitions_of(BY_NAME[name] for name in names)


def check_inputs(tool: Tool, args: dict) -> dict | None:
    """An error the model can act on if the inputs don't match the tool's schema, or None if they do."""
    schema = tool.parameters
    missing = [name for name in schema["required"] if name not in args]
    if missing:
        return {"error": f"{tool.name} needs {', '.join(missing)}"}
    unknown = [name for name in args if name not in schema["properties"]]
    if unknown:
        return {"error": f"{tool.name} has no input called {', '.join(unknown)}"}
    types = {"string": str, "integer": int, "object": dict}
    for name, value in args.items():
        want = schema["properties"][name]["type"]
        if not isinstance(value, types[want]) or isinstance(value, bool):
            return {"error": f"{name} must be a {want}; you sent {value!r}"}
    return None


def run(shop: Shop, name: str, args: dict) -> dict:
    tool = BY_NAME[name]
    return check_inputs(tool, args) or tool.run(shop, **args)
