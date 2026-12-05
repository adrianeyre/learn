"""python -m cafe models: compare the models in data/models.json on quality, speed, context and price."""

from __future__ import annotations

import argparse
import json
from typing import Any

from .common import DATA

HELP = "Compare models on quality, speed, context window and price."


def models() -> list[dict[str, Any]]:
    return json.loads((DATA / "models.json").read_text(encoding="utf-8"))["models"]


def price(model: dict[str, Any]) -> str:
    if model["type"] == "open":
        return f"£{model['server_per_day']:.2f} a day for the server"
    return f"£{model['input_per_million']:.2f} in, £{model['output_per_million']:.2f} out"


def add_arguments(parser: argparse.ArgumentParser) -> None:
    del parser


def run(args: argparse.Namespace) -> int:
    del args
    print(f"{'model':<14}{'type':<8}{'quality':<9}{'speed':>12}{'context':>9}  price (per million tokens)")
    for m in models():
        stars = "*" * m["quality"] + "." * (5 - m["quality"])
        print(
            f"{m['name']:<14}{m['type']:<8}{stars:<9}{m['tokens_per_second']:>8} t/s"
            f"{m['context_window'] // 1000:>8}k  {price(m)}"
        )
    return 0
