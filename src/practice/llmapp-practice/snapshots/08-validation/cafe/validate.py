"""Checks an order from the model before the app trusts it. Model output is untrusted input, like a web form."""

from __future__ import annotations

from typing import Any

from .menu import MENU, MILKS

MAX_QUANTITY = 10  # bigger orders go to the counter


def validate_order(order: Any) -> list[str]:
    """Every problem with the order, or an empty list if it's fine to use."""
    if not isinstance(order, dict):
        return ["the order must be a JSON object"]
    problems = []
    if set(order) != {"items", "unavailable"}:
        problems.append('the order must have exactly two fields, "items" and "unavailable"')
    items = order.get("items")
    if not isinstance(items, list):
        return problems + ['"items" must be a list']
    for i, line in enumerate(items):
        where = f"items[{i}]"
        if not isinstance(line, dict):
            problems.append(f"{where} must be an object")
            continue
        name, quantity, milk = line.get("name"), line.get("quantity"), line.get("milk")
        if name not in MENU:
            problems.append(f"{where}.name: {name!r} is not on the menu")
        if not isinstance(quantity, int) or isinstance(quantity, bool):
            problems.append(f"{where}.quantity: {quantity!r} is not a whole number")
        elif not 1 <= quantity <= MAX_QUANTITY:
            problems.append(f"{where}.quantity: {quantity} is not between 1 and {MAX_QUANTITY}")
        if name in MENU and MENU[name].milk_drink and milk not in MILKS:
            problems.append(f"{where}.milk: {milk!r} must be one of {', '.join(MILKS)}")
        if name in MENU and not MENU[name].milk_drink and milk is not None:
            problems.append(f"{where}.milk: {name} doesn't take milk, so milk must be null")
    unavailable = order.get("unavailable")
    if not isinstance(unavailable, list) or not all(isinstance(u, str) for u in unavailable):
        problems.append('"unavailable" must be a list of strings')
    return problems
