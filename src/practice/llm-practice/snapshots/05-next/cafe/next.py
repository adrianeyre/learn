"""python -m cafe next "TEXT": the base model's probabilities for the next token after some text."""

from __future__ import annotations

import argparse

from practice_model import END, BaseModel, show, tokenise

from .common import bar

HELP = "Show the probabilities for the next token after some text."


def add_arguments(parser: argparse.ArgumentParser) -> None:
    parser.add_argument("text", help="the text so far")
    parser.add_argument("--top", type=int, default=6, help="how many candidates to show (default 6)")


def label(token) -> str:
    return "(end of text)" if token == END else token.show()


def run(args: argparse.Namespace) -> int:
    prediction = BaseModel.pretrained().predict(tokenise(args.text))
    if prediction.based_on:
        print(f"After {show(list(prediction.based_on))}, seen {prediction.seen} times in training:")
    else:
        print(f"It has never seen these last tokens, so it uses how common each token is ({prediction.seen} tokens):")
    shown = list(prediction.probabilities.items())[: args.top]
    width = max(len(label(token)) for token, _ in shown)
    for token, p in shown:
        print(f"  {label(token):<{width}}  {p:>4.0%}  {bar(p)}")
    hidden = len(prediction.probabilities) - len(shown)
    if hidden:
        print(f"  ...and {hidden} more")
    return 0
