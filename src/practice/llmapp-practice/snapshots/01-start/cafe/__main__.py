"""Ask the Café from the command line.

    python -m cafe menu          the menu, with prices and allergens
"""

from __future__ import annotations

import argparse
import sys

from .menu import MENU, pounds


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="python -m cafe", description="Ask the Café, the Learn Café's assistant.")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("menu", help="show the menu")
    args = parser.parse_args(argv)

    try:
        if args.command == "menu":
            for item in MENU.values():
                allergens = ", ".join(item.allergens) or "none"
                print(f"{item.name:<18}{pounds(item.price):>6}   allergens: {allergens}{'   (vegan)' if item.vegan else ''}")
    except Exception as error:  # a command-line tool: say what went wrong in one line
        print(f"error: {type(error).__name__}: {error}", file=sys.stderr)
        return 1
    return 0


sys.exit(main())
