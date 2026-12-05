"""python -m cafe recommend ITEM: "you might also like", from the menu items nearest in meaning."""

from __future__ import annotations

import argparse

from .common import find_item
from .nearest import ranked

HELP = 'Suggest "you might also like" items: the nearest in meaning.'


def recommend(name: str, count: int = 3) -> list[str]:
    """The count menu items most similar to this one, not counting itself."""
    item = find_item(name)
    if item is None:
        raise ValueError(f"There's no {name} on the menu.")
    return [other for _, other in ranked(item["about"]) if other != item["name"]][:count]


def add_arguments(parser: argparse.ArgumentParser) -> None:
    parser.add_argument("item", help="a menu item, such as latte")


def run(args: argparse.Namespace) -> int:
    try:
        print(f"With a {args.item}, you might also like: " + ", ".join(recommend(args.item)))
    except ValueError as error:
        print(error)
        return 1
    return 0
