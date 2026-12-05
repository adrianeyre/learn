"""Turns a customer's message into an order the till can use, with structured output, validation and one repair."""

from __future__ import annotations

import json
from dataclasses import dataclass, field
from typing import Any

from practice_model import ModelError

from .llm import complete, reply_text
from .menu import MENU, MILKS, pounds
from .prompts import ORDER_PROMPT_VERSION, order_messages
from .validate import validate_order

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
        "unavailable": {"type": "array", "items": {"type": "string"}},
    },
    "required": ["items", "unavailable"],
    "additionalProperties": False,
}
RESPONSE_FORMAT = {"type": "json_schema", "json_schema": {"name": "order", "strict": True, "schema": ORDER_SCHEMA}}
FALLBACK = "Sorry, I couldn't take that order automatically. Please order at the counter."


@dataclass
class Result:
    order: dict[str, Any] | None  # a valid order, or None if we fell back
    problems: list[str] = field(default_factory=list)  # what was wrong with the last reply, if anything
    attempts: int = 0  # how many replies it took
    prompt_tokens: int = 0


def take_order(text: str, *, version: str = ORDER_PROMPT_VERSION, log: Any = None) -> Result:
    """Ask the model for an order; if the reply isn't valid, show it the problems once and ask again."""
    messages: list[dict[str, Any]] = order_messages(text, version)
    result = Result(order=None)
    for attempt in (1, 2):
        try:
            response = complete(messages, response_format=RESPONSE_FORMAT)
        except ModelError as error:
            result.problems = [f"the model call failed: {error}"]
            return result
        result.attempts, result.prompt_tokens = attempt, result.prompt_tokens + response["usage"]["prompt_tokens"]
        reply = reply_text(response)
        try:
            order = json.loads(reply)
        except json.JSONDecodeError as error:
            problems = [f"the reply is not valid JSON: {error}"]
        else:
            problems = validate_order(order)
        if log:
            log(f"attempt {attempt}: {reply}")
            for problem in problems:
                log(f"  problem: {problem}")
        if not problems:
            result.order, result.problems = order, []
            return result
        result.problems = problems
        messages = messages + [
            {"role": "assistant", "content": reply},
            {"role": "user", "content": "That order has problems:\n" + "\n".join(f"- {p}" for p in problems)
             + "\nReply with the corrected order as JSON only. Put anything we don't sell in unavailable."},
        ]
    return result


def describe(result: Result) -> str:
    """The order as the customer sees it, priced by the till (never by the model)."""
    if result.order is None:
        return FALLBACK
    lines, total = [], 0
    for line in result.order["items"]:
        item = MENU[line["name"]]
        cost = item.price * line["quantity"]
        total += cost
        milk = f" ({line['milk']} milk)" if line["milk"] and line["milk"] != "whole" else ""
        lines.append(f"{line['quantity']} x {item.name}{milk}".ljust(32) + pounds(cost).rjust(8))
    lines.append("Total".ljust(32) + pounds(total).rjust(8))
    for thing in result.order["unavailable"]:
        lines.append(f"Sorry, we don't sell: {thing}")
    return "\n".join(lines)
