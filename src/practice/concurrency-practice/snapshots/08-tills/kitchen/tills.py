"""python -m kitchen.tills: two tills take the orders, and two baristas make them.

The tills put each order on the counter, a list every thread shares. The baristas keep looking at the counter
for something to make, and go home when the tills close.
"""

import threading
import time

from kitchen.barista import brew
from kitchen.orders import Order, morning_rush

TAKE_SECONDS = 0.05  # how long a till takes to take one order
LOOK_AGAIN_SECONDS = 0.05  # how long a barista waits before looking at an empty counter again

counter: list[Order] = []  # orders waiting to be made, shared by every thread
counter_lock = threading.Lock()
tills_closed = False


def till(orders: list[Order]) -> None:
    for order in orders:
        time.sleep(TAKE_SECONDS)
        with counter_lock:
            counter.append(order)


def barista(made: list[str]) -> None:
    while not tills_closed:
        with counter_lock:
            order = counter.pop(0) if counter else None
        if order is None:
            time.sleep(LOOK_AGAIN_SECONDS)  # nothing to make yet: look again in a moment
            continue
        made.append(brew(order))


def main() -> None:
    global tills_closed
    orders = morning_rush()
    made: list[str] = []
    tills = [threading.Thread(target=till, args=(orders[start::2],)) for start in (0, 1)]
    baristas = [threading.Thread(target=barista, args=(made,)) for _ in range(2)]
    for thread in tills + baristas:
        thread.start()
    for thread in tills:
        thread.join()
    tills_closed = True  # every order has been taken, so the tills close
    for thread in baristas:
        thread.join()
    print(f"Tills took {len(orders)} orders, and the baristas made {len(made)}")
    waiting = sorted(counter, key=lambda order: order.number)
    left = ", ".join(f"order {order.number} ({order.drink})" for order in waiting)
    print(f"Left on the counter: {left or 'nothing'}")


if __name__ == "__main__":
    main()
