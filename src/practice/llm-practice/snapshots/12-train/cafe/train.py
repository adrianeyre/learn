"""python -m cafe train: pre-train a tiny base model from scratch, by counting, and see what it learned.

Pre-training is where a model learns everything it knows: it reads a huge amount of text and adjusts its weights
to get better at predicting the next token. The Practice Model's base model does the simplest version of that: it
counts which token follows which. Training on more text changes what it predicts. Talking to it never does.
"""

from __future__ import annotations

import argparse
from pathlib import Path

from practice_model import END, BaseModel, tokenise
from practice_model.base import CORPUS_FILE

from .common import ROOT, bar

HELP = "Pre-train a tiny base model by counting, and show what it learned."


def add_arguments(parser: argparse.ArgumentParser) -> None:
    parser.add_argument("--with", dest="extra", type=Path, action="append", default=[], help="more text to train on")
    parser.add_argument("--show", default="Try our new", help='text to predict after (default "Try our new")')


def run(args: argparse.Namespace) -> int:
    model = BaseModel()
    for path in [CORPUS_FILE, *args.extra]:
        before_tokens, before_lines = model.tokens_read, model.lines_read
        model.train(path.read_text(encoding="utf-8"))
        name = path.resolve().relative_to(ROOT) if path.resolve().is_relative_to(ROOT) else path
        print(f"Read {model.tokens_read - before_tokens} tokens in {model.lines_read - before_lines} lines of {name}")
    print(f"Learned {model.patterns:,} patterns: which token followed each run of 1 to 3 tokens")
    prediction = model.predict(tokenise(args.show))
    print(f'After "{args.show}" it predicts:')
    for token, p in list(prediction.probabilities.items())[:6]:
        label = "(end of text)" if token == END else token.show()
        print(f"  {label:<14} {p:>4.0%}  {bar(p)}")
    return 0
