"""Turns a customer's message into an order the till can use."""

from __future__ import annotations

import json
from typing import Any

from .llm import complete, reply_text
from .menu import MENU, pounds


def take_order(text: str) -> dict[str, Any]:
    """Ask the model to turn the customer's message into JSON."""
    prompt = 'Turn this order into JSON like {"items": [{"name": "latte", "quantity": 1}]}: ' + text
    return json.loads(reply_text(complete([{"role": "user", "content": prompt}])))


def describe(order: dict[str, Any]) -> str:
    """The order as the customer sees it, priced by the till (never by the model)."""
    lines, total = [], 0
    for line in order["items"]:
        item = MENU[line["name"]]
        cost = item.price * line["quantity"]
        total += cost
        lines.append(f"{line['quantity']} x {item.name}".ljust(32) + pounds(cost).rjust(8))
    lines.append("Total".ljust(32) + pounds(total).rjust(8))
    return "\n".join(lines)
