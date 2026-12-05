"""python -m cafe cost: estimate what an assistant feature costs a day, and how long each answer takes.

    cost per request = input tokens x input price + output tokens x output price
    cost per day     = cost per request x requests per day

An open model you run yourself has no price per token, but its server costs the same every day, busy or not.
"""

from __future__ import annotations

import argparse

from .models import models

HELP = "Estimate the daily cost and answer time of an assistant feature."


def per_request(model: dict, input_tokens: int, output_tokens: int) -> float:
    if model["type"] == "open":
        return 0.0
    return (input_tokens * model["input_per_million"] + output_tokens * model["output_per_million"]) / 1_000_000


def per_day(model: dict, requests: int, input_tokens: int, output_tokens: int) -> float:
    if model["type"] == "open":
        return model["server_per_day"]
    return per_request(model, input_tokens, output_tokens) * requests


def add_arguments(parser: argparse.ArgumentParser) -> None:
    parser.add_argument("--model", help="one model from data/models.json (default: compare them all)")
    parser.add_argument("--requests", type=int, default=400, help="requests a day (default 400)")
    parser.add_argument("--input", type=int, default=600, help="input tokens per request (default 600)")
    parser.add_argument("--output", type=int, default=80, help="output tokens per request (default 80)")


def run(args: argparse.Namespace) -> int:
    chosen = [m for m in models() if args.model in (None, m["name"])]
    if not chosen:
        print(f"There's no model called {args.model} in data/models.json.")
        return 1
    print(f"{args.requests} requests a day, {args.input} tokens in and {args.output} out each")
    print(f"{'model':<14}{'per request':>12}{'per day':>10}{'per 30 days':>13}{'answer takes':>14}")
    for m in chosen:
        seconds = args.output / m["tokens_per_second"]
        day = per_day(m, args.requests, args.input, args.output)
        request, day_cost, month = (
            f"£{per_request(m, args.input, args.output):.5f}",
            f"£{day:.2f}",
            f"£{day * 30:.2f}",
        )
        print(f"{m['name']:<14}{request:>12}{day_cost:>10}{month:>13}{seconds:>13.1f}s")
    return 0
