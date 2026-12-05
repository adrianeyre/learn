"""python -m cafe nearest "TEXT": search the menu by meaning, closest embedding first."""

from __future__ import annotations

import argparse

from practice_model import cosine_similarity, embed

from .common import menu

HELP = "Rank the menu by how similar each item is in meaning to some text."


def ranked(text: str) -> list[tuple[float, str]]:
    """(similarity, item name) for every menu item, most similar first."""
    query = embed(text).vector
    scores = [(cosine_similarity(query, embed(item["about"]).vector), item["name"]) for item in menu()]
    return sorted(scores, key=lambda pair: -pair[0])


def add_arguments(parser: argparse.ArgumentParser) -> None:
    parser.add_argument("text", help="what the customer is looking for")
    parser.add_argument("--top", type=int, default=5, help="how many to show (default 5)")


def run(args: argparse.Namespace) -> int:
    for similarity, name in ranked(args.text)[: args.top]:
        print(f"{similarity:5.2f}  {name}")
    return 0
