"""python -m kitchen.tills: two tills take the orders, and two baristas make them.

The tills are producers: they put each order on a queue. The baristas are consumers: they take orders off the
other end. They never share anything else, so nothing needs a lock.
"""

import queue
import threading
import time

from kitchen.barista import brew
from kitchen.orders import Order, morning_rush

TAKE_SECONDS = 0.05  # how long a till takes to take one order
CLOSED = None  # a sentinel: not an order, but a note that says "go home"


def till(orders: list[Order], counter: queue.Queue[Order | None]) -> None:
    for order in orders:
        time.sleep(TAKE_SECONDS)
        counter.put(order)


def barista(counter: queue.Queue[Order | None], made: queue.Queue[str]) -> None:
    while True:
        order = counter.get()  # waits, without looking again and again, until there's something to take
        if order is CLOSED:
            counter.task_done()
            return
        made.put(brew(order))
        counter.task_done()  # tell the queue this order is finished


def main() -> None:
    orders = morning_rush()
    counter: queue.Queue[Order | None] = queue.Queue()
    made: queue.Queue[str] = queue.Queue()
    tills = [threading.Thread(target=till, args=(orders[start::2], counter)) for start in (0, 1)]
    baristas = [threading.Thread(target=barista, args=(counter, made)) for _ in range(2)]
    for thread in tills + baristas:
        thread.start()
    for thread in tills:
        thread.join()
    for _ in baristas:
        counter.put(CLOSED)  # one sentinel per barista, behind every real order
    counter.join()  # wait until task_done has been called for everything put on the queue
    for thread in baristas:
        thread.join()
    print(f"Tills took {len(orders)} orders, and the baristas made {made.qsize()}")
    print(f"Left on the counter: {'nothing' if counter.empty() else counter.qsize()}")


if __name__ == "__main__":
    main()
