"""python -m cafe info: the Practice Model's model card: what it is, how it was made and what it can't do."""

from __future__ import annotations

import argparse

from practice_model import (
    CONTEXT_WINDOW,
    MODEL_NAME,
    TRAINING_CUTOFF,
    BaseModel,
    dimensions,
    remote_url,
    vocabulary_size,
)
from practice_model.embeddings import _table

from .common import practice_model

HELP = "Show the Practice Model's model card."


def add_arguments(parser: argparse.ArgumentParser) -> None:
    del parser


def run(args: argparse.Namespace) -> int:
    del args
    base = BaseModel.pretrained()
    rows = [
        ("Model", f"{MODEL_NAME}, the Practice Model: a small stand-in for an LLM, for learning"),
        ("Pre-training", f"counted which token follows which in {base.tokens_read} tokens of café text"),
        ("Instruction tuning", f"{len(practice_model().responses)} answers written by hand, in model/"),
        ("Vocabulary", f"{vocabulary_size():,} tokens"),
        ("Context window", f"{CONTEXT_WINDOW} tokens"),
        ("Training cutoff", f"{TRAINING_CUTOFF}: it knows nothing after that"),
        ("Embeddings", f"{len(dimensions())} dimensions, for {len(_table()[1])} café words"),
        ("Runs on", "this computer: free, offline, no account or API key"),
        ("Real model", remote_url() or "none (set PRACTICE_MODEL_URL to use one: see the README)"),
    ]
    width = max(len(name) for name, _ in rows)
    for name, value in rows:
        print(f"{name + ':':<{width + 1}} {value}")
    return 0
