"""Orders. An order is a dictionary holding a list of lines; each line is a dictionary too."""

from typing import Any

from cafe.menu import find_item


def new_order() -> dict[str, Any]:
    """Return a new, empty order."""
    return {"lines": []}


def add_item(order: dict[str, Any], item: dict[str, Any], quantity: int = 1) -> None:
    """Add a line to the order."""
    order["lines"].append({"item": item, "quantity": quantity})


def line_total(line: dict[str, Any]) -> int:
    """Return the price of one line, in pence."""
    return line["item"]["price"] * line["quantity"]


def order_total(order: dict[str, Any]) -> int:
    """Return the price of the whole order, in pence."""
    return sum(line_total(line) for line in order["lines"])


def vat_included(order: dict[str, Any]) -> int:
    """Return the VAT already included in the total, in pence. Gift cards have no VAT."""
    taxable = 0
    for line in order["lines"]:
        if line["item"]["kind"] == "drink":
            taxable += line_total(line)
        elif line["item"]["kind"] == "food":
            taxable += line_total(line)
        elif line["item"]["kind"] == "gift card":
            pass
    return round(taxable / 6)


def parse_words(words: list[str]) -> dict[str, Any]:
    """Turn words such as ["latte=2", "scone"] into an order."""
    order = new_order()
    for word in words:
        name, _, quantity = word.partition("=")
        add_item(order, find_item(name), int(quantity or 1))
    return order

