"""Ask the Café from the command line.

    python -m cafe menu                         the menu, with prices and allergens
    python -m cafe ask "Is the flapjack vegan?" ask a question
    python -m cafe classify "Two lattes please" sort a message: menu-question, order, complaint or other
    python -m cafe order "Two oat lattes"       turn a message into an order
    python -m cafe chat                         a conversation, one question per line (Ctrl+D to finish)
"""

from __future__ import annotations

import argparse
import json
import sys
import time

from .assistant import NOTES, LABELS, ask, classify, messages_for
from .chat import chat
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
    p.add_argument("--stream", action="store_true", help="print the answer as it arrives")
    p.add_argument("--stop-after", type=int, metavar="N", help="stop reading a stream after N pieces")
    p.add_argument("--timing", action="store_true", help="say how long the answer took")
    p.add_argument("--timeout", type=float, metavar="SECONDS", help="give up on an attempt after this long")
    p.add_argument("--usage", action="store_true", help="show the tokens used")
    p = commands.add_parser("classify", help="sort a message into a label")
    p.add_argument("message")
    p = commands.add_parser("order", help="turn a message into an order")
    p.add_argument("message")
    p.add_argument("--verbose", action="store_true", help="show each reply and any problems with it")
    p = commands.add_parser("chat", help="a conversation, one question per line")
    p.add_argument("--usage", action="store_true", help="show the tokens each turn used")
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
        elif args.command == "chat":
            chat((line.strip() for line in sys.stdin if line.strip()), usage=args.usage)
    except Exception as error:  # a command-line tool: say what went wrong in one line
        print(f"error: {type(error).__name__}: {error}", file=sys.stderr)
        return 1
    return 0


def _ask(args: argparse.Namespace) -> int:
    if args.show_prompt:
        print(json.dumps(messages_for(args.question), indent=2, ensure_ascii=False))
    start, first = time.monotonic(), None

    def show(text: str) -> None:
        nonlocal first
        first = first if first is not None else time.monotonic() - start
        print(text, end="", flush=True)

    answer = ask(args.question, stream=args.stream, on_text=show, stop_after=args.stop_after, timeout=args.timeout)
    took = time.monotonic() - start
    if first is None:  # nothing was streamed, so print the whole answer now
        print(answer.text + (" " + NOTES[answer.status] if answer.status in NOTES else ""))
    elif answer.status in NOTES:
        print(" " + NOTES[answer.status])
    else:
        print()
    if args.trace:
        for line in answer.trace:
            print(f"  tool: {line}")
    if args.timing:
        if args.stream and first is not None:
            print(f"[first words after {first:.1f}s, whole answer after {took:.1f}s]")
        else:
            print(f"[whole answer after {took:.1f}s]")
    if args.usage:
        calls = f"{answer.calls} model call{'s' if answer.calls != 1 else ''}"
        print(f"[{calls}: {answer.prompt_tokens} prompt tokens ({answer.cached_tokens} cached), "
              f"{answer.completion_tokens} completion tokens]")
    return 0


sys.exit(main())
