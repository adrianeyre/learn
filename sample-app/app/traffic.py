"""Steady pretend customers for the café, so the dashboards and alerts always have something to show.

    python -m app.traffic --url http://cafe:8000 --rate 2

Sends about ``--rate`` requests a second, forever (or ``--count`` requests): mostly menu views and orders, and a few
requests for a page that isn't there (404s). Orders go through ``POST /orders``, so when the café has a kitchen,
each one is a two-service trace. Every 100 orders it clears them, so the café's orders file stays small. It prints
one line every ``--report`` seconds. Only the standard library is used.
"""

from __future__ import annotations

import argparse
import json
import os
import random
import sys
import time
import urllib.error
import urllib.request
from collections import Counter

ITEMS = ("coffee", "tea", "hot chocolate", "cake", "toast")
CUSTOMERS = ("Sam", "Ali", "Priya", "Leo", "Mei", "Tom")
API_ITEMS = ("flat-white", "tea", "croissant", "carrot-cake")

# (weight, method, path): what a customer does, and how often.
VISITS = (
    (20, "GET", "/"),
    (25, "GET", "/api/menu"),
    (10, "GET", "/api/menu/{api_item}"),
    (40, "POST", "/orders"),
    (5, "GET", "/api/specials-board"),
)


def send(base: str, method: str, path: str, body: dict | None = None, timeout: float = 10.0) -> int:
    """Send one request and return its status code (0 if the café didn't answer)."""
    data = json.dumps(body).encode() if body is not None else None
    headers = {"Content-Type": "application/json"} if body is not None else {}
    req = urllib.request.Request(base + path, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            resp.read()
            return resp.status
    except urllib.error.HTTPError as err:
        return err.code
    except (urllib.error.URLError, TimeoutError, ConnectionError):
        return 0


def visit(base: str, rng: random.Random) -> tuple[str, int]:
    """One customer visit, chosen at random by weight. Returns what was sent and its status."""
    weights = [weight for weight, _, _ in VISITS]
    _, method, path = rng.choices(VISITS, weights=weights)[0]
    path = path.format(api_item=rng.choice(API_ITEMS))
    body = {"item": rng.choice(ITEMS), "customer": rng.choice(CUSTOMERS)} if method == "POST" else None
    return f"{method} {path}", send(base, method, path, body)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--url", default=os.environ.get("CAFE_URL", "http://cafe:8000"), help="the café's address")
    parser.add_argument(
        "--rate", type=float, default=float(os.environ.get("TRAFFIC_RATE", "2")), help="requests a second"
    )
    parser.add_argument("--count", type=int, default=0, help="stop after this many requests (0: never stop)")
    parser.add_argument("--report", type=float, default=30, help="seconds between summary lines")
    parser.add_argument("--seed", type=int, default=None, help="a seed, for the same visits every run")
    args = parser.parse_args(argv)
    base = args.url.rstrip("/")
    rng = random.Random(args.seed)
    gap = 1 / args.rate if args.rate > 0 else 0

    statuses: Counter[str] = Counter()
    sent = orders = 0
    last_report = time.monotonic()
    print(f"sending about {args.rate:g} requests a second to {base}", flush=True)
    while not args.count or sent < args.count:
        started = time.monotonic()
        what, status = visit(base, rng)
        sent += 1
        statuses["no answer" if status == 0 else f"{status // 100}xx"] += 1
        if what == "POST /orders" and status == 201:
            orders += 1
            if orders % 100 == 0:
                send(base, "DELETE", "/orders")
        now = time.monotonic()
        if now - last_report >= args.report or (args.count and sent == args.count):
            summary = ", ".join(f"{count} {kind}" for kind, count in sorted(statuses.items()))
            print(f"sent {sum(statuses.values())} requests: {summary}", flush=True)
            statuses.clear()
            last_report = now
        time.sleep(max(0.0, gap - (time.monotonic() - started)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
