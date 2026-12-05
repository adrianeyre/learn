"""python -m kitchen.client: order drinks from the kitchen server (start it first with python -m kitchen.server).

    python -m kitchen.client                     orders the morning rush, all at once, in a TaskGroup
    python -m kitchen.client latte "cold brew"   orders these drinks
    python -m kitchen.client --gather            uses asyncio.gather instead of a TaskGroup
    python -m kitchen.client --port 9000         talks to a server on port 9000 (or set KITCHEN_PORT=9000)

It gives up on any drink that isn't ready within a second.
"""

import argparse
import asyncio

from kitchen.orders import morning_rush
from kitchen.server import HOST, default_port
from kitchen.timer import stopwatch

GIVE_UP_AFTER = 1.0  # seconds


async def order(drink: str, port: int) -> str:
    """Order one drink: connect, ask for it, and wait for the kitchen's answer."""
    reader, writer = await asyncio.open_connection(HOST, port)
    try:
        writer.write(f"{drink}\n".encode())
        await writer.drain()
        return (await reader.readline()).decode().strip()
    finally:
        # If the order is cancelled while it waits, this still runs, so the connection is always closed.
        writer.close()
        await writer.wait_closed()


async def order_or_give_up(drink: str, port: int) -> str:
    try:
        async with asyncio.timeout(GIVE_UP_AFTER):  # cancels the order if it takes longer than this
            return await order(drink, port)
    except TimeoutError:
        return f"GAVE UP on {drink} after {GIVE_UP_AFTER:.0f}s"


async def order_all(drinks: list[str], port: int, gather: bool = False) -> None:
    with stopwatch(f"{len(drinks)} drinks"):
        if gather:
            answers = await asyncio.gather(*(order_or_give_up(drink, port) for drink in drinks))
        else:
            async with asyncio.TaskGroup() as group:  # waits for every task started inside it
                tasks = [group.create_task(order_or_give_up(drink, port)) for drink in drinks]
            answers = [task.result() for task in tasks]
    for answer in answers:
        print(answer)


def main() -> None:
    parser = argparse.ArgumentParser(prog="python -m kitchen.client")
    parser.add_argument("drinks", nargs="*", help="the drinks to order (default: the morning rush)")
    parser.add_argument("--gather", action="store_true", help="use asyncio.gather instead of a TaskGroup")
    parser.add_argument("--port", type=int, default=default_port(), help="the server's port (default 8470)")
    args = parser.parse_args()
    drinks = args.drinks or [rush_order.drink for rush_order in morning_rush()]
    try:
        asyncio.run(order_all(drinks, args.port, gather=args.gather))
    except* ConnectionRefusedError:
        raise SystemExit(
            f"Can't reach the kitchen server on {HOST}:{args.port}. Start it first with python -m kitchen.server"
        ) from None


if __name__ == "__main__":
    main()
