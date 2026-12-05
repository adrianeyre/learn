"""python -m cafe embed "TEXT" ["TEXT" ...]: turn text into the Practice Model's embeddings, and compare them."""

from __future__ import annotations

import argparse

from practice_model import cosine_similarity, dimensions, embed

HELP = "Show the embedding of some text, and how similar two texts are."


def add_arguments(parser: argparse.ArgumentParser) -> None:
    parser.add_argument("texts", nargs="+", metavar="TEXT", help="one text, or two to compare")


def run(args: argparse.Namespace) -> int:
    embeddings = [embed(text) for text in args.texts]
    width = max(14, *(len(e.text) for e in embeddings))
    print(" " * width + "".join(f"{name:>8}" for name in dimensions()))
    for e in embeddings:
        print(f"{e.text:<{width}}" + "".join(f"{value:>8.2f}" for value in e.vector))
    for e in embeddings:
        if e.skipped:
            print(f"(skipped in \"{e.text}\": {', '.join(e.skipped)})")
    if len(embeddings) == 2:
        similarity = cosine_similarity(embeddings[0].vector, embeddings[1].vector)
        print(f"Cosine similarity: {similarity:.2f}")
    return 0
