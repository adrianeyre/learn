"""python -m cafe budget: does every menu description fit in the app's token budget?

The ordering app shows a short description of each item, written by the assistant. Every description costs tokens,
so the app gives each one a budget. Tokens, not characters or words, are what count.
"""

from __future__ import annotations

import argparse

from practice_model import count_tokens

from .common import menu

HELP = "Check every menu description fits in a token budget."
BUDGET = 8


def fits(text: str, budget: int = BUDGET) -> bool:
    """Whether the text is at most budget tokens."""
    return count_tokens(text) <= budget


def add_arguments(parser: argparse.ArgumentParser) -> None:
    parser.add_argument("--budget", type=int, default=BUDGET, help=f"tokens allowed for each (default {BUDGET})")


def run(args: argparse.Namespace) -> int:
    over = 0
    for item in menu():
        tokens = count_tokens(item["about"])
        verdict = "ok" if tokens <= args.budget else "over"
        over += verdict == "over"
        print(f"{item['name']:<20} {tokens:>3} {'token' if tokens == 1 else 'tokens'}  {verdict}")
    print(f"{over} of {len(menu())} descriptions are over the budget of {args.budget} tokens")
    return 1 if over else 0
