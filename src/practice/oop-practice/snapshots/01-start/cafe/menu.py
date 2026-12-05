"""The café's menu. Every item is a dictionary with a name, a kind and a price in pence."""

from typing import Any

MENU: list[dict[str, Any]] = [
    {"name": "latte", "kind": "drink", "price": 320},
    {"name": "cappuccino", "kind": "drink", "price": 310},
    {"name": "tea", "kind": "drink", "price": 220},
    {"name": "scone", "kind": "food", "price": 250},
    {"name": "toastie", "kind": "food", "price": 450},
    {"name": "gift-card", "kind": "gift card", "price": 1000},
]


def find_item(name: str) -> dict[str, Any]:
    """Return the menu item with this name."""
    for item in MENU:
        if item["name"] == name:
            return item
    raise KeyError(f"{name!r} isn't on the menu")
