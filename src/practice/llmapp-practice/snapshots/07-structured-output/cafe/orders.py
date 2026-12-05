"""Turns a customer's message into an order the till can use, with structured output."""

from __future__ import annotations

import json
from collections.abc import Callable
from typing import Any

from .llm import complete, reply_text
from .menu import MENU, MILKS, pounds
from .prompts import order_messages

# The JSON Schema the reply must match. Chat APIs that support structured output use it to shape the reply.
ORDER_SCHEMA: dict[str, Any] = {
    "type": "object",
    "properties": {
        "items": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "name": {"type": "string"},
                    "quantity": {"type": "integer"},
                    "milk": {"type": ["string", "null"], "enum": [*MILKS, None]},
                },
                "required": ["name", "quantity", "milk"],
                "additionalProperties": False,
            },
        },
    },
    "required": ["items"],
    "additionalProperties": False,
}
RESPONSE_FORMAT = {"type": "json_schema", "json_schema": {"name": "order", "strict": True, "schema": ORDER_SCHEMA}}


def take_order(text: str, *, log: Callable[[str], None] | None = None) -> dict[str, Any]:
    """Ask the model for an order as JSON that matches ORDER_SCHEMA, and parse it."""
    reply = reply_text(complete(order_messages(text), response_format=RESPONSE_FORMAT))
    if log:
        log(reply)
    return json.loads(reply)


def describe(order: dict[str, Any]) -> str:
    """The order as the customer sees it, priced by the till (never by the model)."""
    lines, total = [], 0
    for line in order["items"]:
        item = MENU[line["name"]]
        cost = item.price * line["quantity"]
        total += cost
        milk = f" ({line['milk']} milk)" if line["milk"] and line["milk"] != "whole" else ""
        lines.append(f"{line['quantity']} x {item.name}{milk}".ljust(32) + pounds(cost).rjust(8))
    lines.append("Total".ljust(32) + pounds(total).rjust(8))
    return "\n".join(lines)
