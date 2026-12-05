"""python -m kitchen.pool: let concurrent.futures start, reuse and join the workers for you.

    python -m kitchen.pool orders    the morning rush, and one drink the café doesn't make, for a pool of 3 baristas
    python -m kitchen.pool sales     the four tills' sales, added up by a pool
"""

import argparse

# Both are imported, so swapping one for the other is a one-line change.
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor

from kitchen.barista import make_drink
from kitchen.orders import Order, morning_rush
from kitchen.sales import TILLS, pounds, till_total
from kitchen.stock import Stock
from kitchen.timer import stopwatch

BARISTAS = 3


def orders() -> None:
    todays_orders = [*morning_rush(), Order(7, "milkshake")]
    stock = Stock({"milk": 20})
    with stopwatch(f"{len(todays_orders)} orders"):
        with ThreadPoolExecutor(max_workers=BARISTAS) as pool:
            # submit hands the pool one job and straight away returns a Future: a promise of its result.
            futures = [pool.submit(make_drink, order, stock) for order in todays_orders]
            for future in futures:
                try:
                    print(future.result())  # waits for this job; raises the job's exception, if it raised one
                except ValueError as error:
                    print(f"Sorry, {error}")
    print(f"Milk left: {stock.left('milk')} (started with 20)")


def sales() -> None:
    with stopwatch(f"{len(TILLS)} tills"):
        with ProcessPoolExecutor(max_workers=len(TILLS)) as pool:
            totals = list(pool.map(till_total, TILLS))  # like map(), but each call runs on a worker
    for till, total in zip(TILLS, totals, strict=True):
        print(f"Till {till}: {pounds(total)}")
    print(f"All tills: {pounds(sum(totals))}")


def main() -> None:
    parser = argparse.ArgumentParser(prog="python -m kitchen.pool")
    parser.add_argument("job", choices=["orders", "sales"])
    args = parser.parse_args()
    if args.job == "orders":
        orders()
    else:
        sales()


if __name__ == "__main__":
    main()
