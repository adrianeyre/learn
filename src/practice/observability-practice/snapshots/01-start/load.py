"""Sends a busy few minutes of orders to the café, a few at a time, and says how each one went.

    python load.py                  20 orders, 4 at a time
    python load.py --orders 50      more orders
    python load.py --at-once 1      one at a time

The orders are the same every time (they come from a fixed random seed), so every run can be compared with the last.
Some ask for oat milk, some for a cheese toastie, and some for a blueberry muffin.
"""

import argparse
import json
import random
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from http import HTTPStatus

from cafe import web

CUSTOMERS = ["C-1001", "C-1002", "C-1003", "C-1004", "C-1005", "C-1006"]
ITEMS = ["latte", "flat white", "cappuccino", "espresso", "tea", "hot chocolate", "cheese toastie", "croissant", "blueberry muffin"]
WEIGHTS = [6, 4, 3, 2, 2, 1, 2, 2, 1]
TEST_CARD = "4242 4242 4242 4242"  # a test card number: it can't pay for anything real


def orders(count):
    """The same list of orders every time."""
    rng = random.Random(96)
    made = []
    for number in range(1, count + 1):
        item = rng.choices(ITEMS, WEIGHTS)[0]
        milk = rng.choice(["dairy", "dairy", "oat"]) if item in ("latte", "flat white", "cappuccino", "hot chocolate") else None
        order = {"customer": rng.choice(CUSTOMERS), "item": item, "card": TEST_CARD}
        if milk:
            order["milk"] = milk
        made.append((number, order))
    return made


def send(url, order):
    request = urllib.request.Request(
        f"{url}/orders", data=json.dumps(order).encode(), headers={"Content-Type": "application/json"}, method="POST"
    )
    started = time.perf_counter()
    try:
        with urllib.request.urlopen(request, timeout=10) as response:
            status = response.status
    except urllib.error.HTTPError as error:
        status = error.code
    except OSError:
        status = 0
    return status, (time.perf_counter() - started) * 1000


def describe(order):
    return f"{order['item']} ({order['milk']})" if order.get("milk") else order["item"]


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--orders", type=int, default=20, help="how many orders to send (default 20)")
    parser.add_argument("--at-once", type=int, default=4, help="how many to send at the same time (default 4)")
    parser.add_argument("--url", default=f"http://127.0.0.1:{web.ORDERS_PORT}", help="the Orders service")
    args = parser.parse_args()

    todo = orders(args.orders)
    print(f"Sending {len(todo)} orders to {args.url}, {args.at_once} at a time\n")
    with ThreadPoolExecutor(max_workers=args.at_once) as pool:
        results = list(pool.map(lambda job: (job, send(args.url, job[1])), todo))

    if all(status == 0 for _, (status, _) in results):
        print(f"Couldn't reach the café at {args.url}. Is it running? Start it with: python -m cafe up")
        return 1
    print(f"  {'#':>3}  {'customer':<8}  {'order':<22}  {'answer':<17}  {'time':>7}")
    for (number, order), (status, ms) in results:
        answer = f"{status} {HTTPStatus(status).phrase}" if status else "no answer"
        print(f"  {number:>3}  {order['customer']:<8}  {describe(order):<22}  {answer:<17}  {ms:>4.0f} ms")
    placed = sum(1 for _, (status, _) in results if status == 201)
    (number, order), (_, ms) = max(results, key=lambda result: result[1][1])
    print(f"\n{len(results)} orders: {placed} placed, {len(results) - placed} failed. "
          f"Slowest: #{number} {describe(order)}, {ms:.0f} ms.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
