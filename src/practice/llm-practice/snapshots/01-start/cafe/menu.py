"""python -m cafe menu [ITEM]: the café's menu, from data/menu.json: the facts the assistant should agree with."""

from __future__ import annotations

import argparse

from .common import find_item, menu

HELP = "Show the café's menu, or one item's price and allergens."


def add_arguments(parser: argparse.ArgumentParser) -> None:
    parser.add_argument("item", nargs="*", help="a menu item, such as carrot cake")


def run(args: argparse.Namespace) -> int:
    if args.item:
        name = " ".join(args.item)
        item = find_item(name)
        if item is None:
            print(f"There's no {name} on the menu.")
            return 1
        print(f"{item['name']} (£{item['price']:.2f}): {item['about']}")
        print(f"Allergens: {', '.join(item['allergens']) or 'none'}")
        return 0
    for item in menu():
        allergens = ", ".join(item["allergens"]) or "none"
        print(f"{item['name']:<20} £{item['price']:.2f}  {allergens}")
    return 0
