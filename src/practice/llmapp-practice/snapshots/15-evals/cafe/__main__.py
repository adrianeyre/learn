"""Ask the Café from the command line.

    python -m cafe menu                         the menu, with prices and allergens
    python -m cafe ask "Is the flapjack vegan?" ask a question
    python -m cafe classify "Two lattes please" sort a message: menu-question, order, complaint or other
    python -m cafe order "Two oat lattes"       turn a message into an order
    python -m cafe chat                         a conversation, one question per line (Ctrl+D to finish)
    python -m cafe tokens "Some text"           how many tokens some text is
    python -m cafe cost                         what a question costs, and what a day of them costs
    python -m cafe evals                        score the order assistant on the eval cases
"""

from __future__ import annotations

import argparse
import json
import sys
import time

from practice_model import tokenise

from . import cache
from .assistant import NOTES, LABELS, ask, classify, messages_for
from .chat import chat
from .cost import report
from .evals import run
from .menu import MENU, pounds
from .orders import describe, take_order
from .prompts import ORDER_PROMPT_VERSION, ORDER_PROMPTS, SYSTEM_PROMPT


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
    p.add_argument("--no-cache", action="store_true", help="don't use the response cache")
    p = commands.add_parser("classify", help="sort a message into a label")
    p.add_argument("message")
    p = commands.add_parser("order", help="turn a message into an order")
    p.add_argument("message")
    p.add_argument("--verbose", action="store_true", help="show each reply and any problems with it")
    p = commands.add_parser("chat", help="a conversation, one question per line")
    p.add_argument("--usage", action="store_true", help="show the tokens each turn used")
    p = commands.add_parser("tokens", help="split some text into tokens")
    p.add_argument("text")
    p = commands.add_parser("cost", help="what a question costs")
    p.add_argument("--question", default="Is the flapjack vegan?")
    p.add_argument("--per-day", type=int, default=2000)
    p = commands.add_parser("evals", help="score the order assistant")
    p.add_argument("--prompt", choices=sorted(ORDER_PROMPTS), default=ORDER_PROMPT_VERSION)
    p.add_argument("--min-score", type=float, help="fail (exit 1) if the score is below this, from 0 to 1")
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
        elif args.command == "tokens":
            tokens = tokenise(args.text)
            print(" | ".join(repr(t) for t in tokens))
            print(f"{len(tokens)} tokens")
        elif args.command == "cost":
            print(report(args.question, ask(args.question), args.per_day))
        elif args.command == "evals":
            lines, score = run(args.prompt)
            print("\n".join(lines))
            if args.min_score is not None and score < args.min_score:
                print(f"FAIL: the score is below {args.min_score:.0%}")
                return 1
    except Exception as error:  # a command-line tool: say what went wrong in one line
        print(f"error: {type(error).__name__}: {error}", file=sys.stderr)
        return 1
    return 0


def _ask(args: argparse.Namespace) -> int:
    if args.show_prompt:
        print(json.dumps(messages_for(args.question), indent=2, ensure_ascii=False))
    key = cache.key(SYSTEM_PROMPT, args.question)
    hit = None if args.no_cache else cache.get(key)
    if hit is not None:
        print(hit)
        if args.usage:
            print("[from the response cache: no model call, 0 tokens]")
        return 0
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
    if answer.status == "ok" and not args.no_cache:
        cache.put(key, answer.text)
    return 0


sys.exit(main())
