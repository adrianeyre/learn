"""python -m kitchen.threaded: a barista (a thread) for every order in the morning rush, all at once."""

import threading

from kitchen.barista import make_drink
from kitchen.orders import Order, morning_rush
from kitchen.stock import Stock
from kitchen.timer import stopwatch


def main() -> None:
    orders = morning_rush()
    stock = Stock({"milk": 20})  # one stock count, shared by every thread
    ready: list[str] = [""] * len(orders)  # one list, shared too: each thread fills in its own slot

    def barista(slot: int, order: Order) -> None:
        ready[slot] = make_drink(order, stock)

    threads = [
        threading.Thread(target=barista, args=(slot, order), name=f"barista-{order.number}")
        for slot, order in enumerate(orders)
    ]
    with stopwatch(f"{len(orders)} orders"):
        for thread in threads:
            thread.start()  # start every barista...
        for thread in threads:
            thread.join()  # ...then wait for every one of them to finish
    for drink in ready:
        print(drink)
    print(f"Milk left: {stock.left('milk')} (started with 20, {len(orders)} drinks made)")


if __name__ == "__main__":
    main()
