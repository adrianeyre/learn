"""Tools the model can ask the app to run. The model never runs code itself: it asks, and we decide."""

from __future__ import annotations

import json
from collections.abc import Callable
from typing import Any

from .menu import find, pounds

# What the model is told about each tool: a name, a description of when to use it, and a JSON Schema for its input.
TOOLS: list[dict[str, Any]] = [
    {
        "type": "function",
        "function": {
            "name": "menu_price",
            "description": "Look up the price of one item on the Learn Café menu. Use it whenever a customer asks what something costs.",
            "parameters": {
                "type": "object",
                "properties": {"item": {"type": "string", "description": "The menu item, such as 'flat white'"}},
                "required": ["item"],
                "additionalProperties": False,
            },
        },
    }
]


def menu_price(item: str) -> dict[str, str]:
    """The price of one menu item, from the till's menu (never from the model)."""
    found = find(item)
    if found is None:
        return {"item": item, "error": "not on the menu"}
    return {"item": found.name, "price": pounds(found.price)}


FUNCTIONS: dict[str, Callable[..., dict[str, str]]] = {"menu_price": menu_price}


def run_tool(call: dict[str, Any]) -> dict[str, str]:
    """Run one tool call from the model and return the message that carries its result back."""
    name = call["function"]["name"]
    try:
        arguments = json.loads(call["function"]["arguments"])
        result = FUNCTIONS[name](**arguments)
    except KeyError:
        result = {"error": f"there is no tool called {name}"}
    except (TypeError, json.JSONDecodeError) as error:
        result = {"error": f"bad arguments: {error}"}
    return {"role": "tool", "tool_call_id": call["id"], "content": json.dumps(result, ensure_ascii=False)}
