"""Ask the Café from the command line.

    python -m cafe menu                         the menu, with prices and allergens
    python -m cafe ask "Is the flapjack vegan?" ask a question
    python -m cafe classify "Two lattes please" sort a message: menu-question, order, complaint or other
    python -m cafe order "Two oat lattes"       turn a message into an order
"""

from __future__ import annotations

import argparse
import json
import sys

from .assistant import LABELS, ask, classify, messages_for
from .menu import MENU, pounds
from .orders import describe, take_order


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="python -m cafe", description="Ask the Café, the Learn Café's assistant.")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("menu", help="show the menu")
    p = commands.add_parser("ask", help="ask a question")
    p.add_argument("question")
    p.add_argument("--show-prompt", action="store_true", help="print the messages sent to the model first")
    p.add_argument("--trace", action="store_true", help="show each tool the model asks for")
    p = commands.add_parser("classify", help="sort a message into a label")
    p.add_argument("message")
    p = commands.add_parser("order", help="turn a message into an order")
    p.add_argument("message")
    p.add_argument("--verbose", action="store_true", help="show each reply and any problems with it")
    args = parser.parse_args(argv)

    try:
        if args.command == "menu":
            for item in MENU.values():
                allergens = ", ".join(item.allergens) or "none"
                print(f"{item.name:<18}{pounds(item.price):>6}   allergens: {allergens}{'   (vegan)' if item.vegan else ''}")
        elif args.command == "ask":
            return _ask(args)
        elif args.command == "classify":
            label = classify(args.message)
            print(label if label in LABELS else f"{label}   (not a known label)")
        elif args.command == "order":
            log = (lambda text: print(text, file=sys.stderr)) if args.verbose else None
            print(describe(take_order(args.message, log=log)))
    except Exception as error:  # a command-line tool: say what went wrong in one line
        print(f"error: {type(error).__name__}: {error}", file=sys.stderr)
        return 1
    return 0


def _ask(args: argparse.Namespace) -> int:
    if args.show_prompt:
        print(json.dumps(messages_for(args.question), indent=2, ensure_ascii=False))
    answer = ask(args.question)
    print(answer.text)
    if args.trace:
        for line in answer.trace:
            print(f"  tool: {line}")
    return 0


sys.exit(main())
