"""python -m kitchen.async_kitchen: one thread, one event loop, and a coroutine for every order in the morning rush.

A clock runs on the event loop too, ticking every 0.05 seconds. If anything stops the loop from running other
coroutines, the clock stops ticking, and the longest gap between its ticks shows for how long.
"""

import asyncio
import time

from kitchen.menu import DRINKS, brew_seconds
from kitchen.orders import Order, morning_rush
from kitchen.stock import POUR_SECONDS
from kitchen.timer import stopwatch, tenths

TICK_SECONDS = 0.05


async def make_drink(order: Order, stock: dict[str, int]) -> str:
    if order.drink not in DRINKS:
        raise ValueError(f"order {order.number}: we don't make {order.drink}")
    await asyncio.sleep(brew_seconds(order.drink))  # wait on the machine, and let the loop run something else
    await asyncio.sleep(POUR_SECONDS)  # pour the milk, the same
    # No lock: only one coroutine runs at a time, and nothing awaits between reading and writing the count.
    stock["milk"] -= 1
    return f"order {order.number}: {order.drink}"


async def clock(ticks: list[float]) -> None:
    while True:
        ticks.append(time.perf_counter())
        await asyncio.sleep(TICK_SECONDS)


async def main() -> None:
    orders = morning_rush()
    stock = {"milk": 20}
    ticks: list[float] = []
    ticking = asyncio.create_task(clock(ticks))
    with stopwatch(f"{len(orders)} orders"):
        drinks = await asyncio.gather(*(make_drink(order, stock) for order in orders))
    ticks.append(time.perf_counter())
    ticking.cancel()
    for drink in drinks:
        print(drink)
    print(f"Milk left: {stock['milk']} (started with 20, {len(orders)} drinks made)")
    longest_gap = max(later - earlier for earlier, later in zip(ticks, ticks[1:]))
    print(f"Longest the clock stopped ticking: {tenths(longest_gap)}")


if __name__ == "__main__":
    asyncio.run(main())
