"""python -m kitchen.compare: the same jobs with every model in the Course, side by side.

Brewing is waiting (I/O-bound). Adding up the tills is working (CPU-bound). Watch which model helps which.
"""

import asyncio
import threading
import time
from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor

from kitchen import async_kitchen, sales
from kitchen.barista import make_drink
from kitchen.orders import morning_rush
from kitchen.stock import Stock
from kitchen.timer import tenths

ORDERS = morning_rush()


def one_after_another() -> None:
    stock = Stock({"milk": 20})
    for order in ORDERS:
        make_drink(order, stock)


def a_thread_each() -> None:
    stock = Stock({"milk": 20})
    threads = [threading.Thread(target=make_drink, args=(order, stock)) for order in ORDERS]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()


def a_pool_of_three() -> None:
    stock = Stock({"milk": 20})
    with ThreadPoolExecutor(max_workers=3) as pool:
        for order in ORDERS:
            pool.submit(make_drink, order, stock)


def one_event_loop() -> None:
    async def rush() -> None:
        stock = {"milk": 20}
        await asyncio.gather(*(async_kitchen.make_drink(order, stock) for order in ORDERS))

    asyncio.run(rush())


def measure(label: str, job: Callable[[], object]) -> None:
    start = time.perf_counter()
    start_working = time.process_time()
    job()
    elapsed = time.perf_counter() - start
    working = time.process_time() - start_working
    print(f"  {label:<28}{tenths(elapsed):>8}{tenths(working):>9}")


def main() -> None:
    print(f"{len(ORDERS)} orders (waiting)            on the clock  working")
    measure("one after another", one_after_another)
    measure("a thread for each order", a_thread_each)
    measure("a pool of 3 threads", a_pool_of_three)
    measure("asyncio, on one thread", one_event_loop)
    print(f"{len(sales.TILLS)} tills (working)")
    measure("one after another", sales.one_after_another)
    measure("a thread for each till", sales.with_threads)
    measure("a process for each till", sales.with_processes)
    print("(Work done in other processes isn't counted as this one working.)")


if __name__ == "__main__":
    main()
