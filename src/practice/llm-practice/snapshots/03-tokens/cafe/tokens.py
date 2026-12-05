"""python -m cafe tokens "TEXT": split text into the Practice Model's tokens and count them."""

from __future__ import annotations

import argparse

from practice_model import show, tokenise

HELP = "Split text into tokens, and count them."


def add_arguments(parser: argparse.ArgumentParser) -> None:
    parser.add_argument("text", help="the text to split")
    parser.add_argument("--ids", action="store_true", help="also show each token's ID, the number the model sees")


def run(args: argparse.Namespace) -> int:
    tokens = tokenise(args.text)
    print(show(tokens))
    if args.ids:
        print(" ".join(str(token.id) for token in tokens))
    words = len(args.text.split())
    print(f"{len(tokens)} tokens, {len(args.text)} characters, {words} words")
    return 0
