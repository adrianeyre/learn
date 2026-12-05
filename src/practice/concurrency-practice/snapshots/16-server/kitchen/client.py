"""python -m kitchen.client: order drinks from the kitchen server (start it first with python -m kitchen.server).

    python -m kitchen.client                     orders the morning rush
    python -m kitchen.client latte "cold brew"   orders these drinks
    python -m kitchen.client --port 9000         talks to a server on port 9000 (or set KITCHEN_PORT=9000)
"""

import argparse
import asyncio

from kitchen.orders import morning_rush
from kitchen.server import HOST, default_port
from kitchen.timer import stopwatch


async def order(drink: str, port: int) -> str:
    """Order one drink: connect, ask for it, and wait for the kitchen's answer."""
    reader, writer = await asyncio.open_connection(HOST, port)
    try:
        writer.write(f"{drink}\n".encode())
        await writer.drain()
        return (await reader.readline()).decode().strip()
    finally:
        writer.close()
        await writer.wait_closed()


async def order_all(drinks: list[str], port: int) -> None:
    with stopwatch(f"{len(drinks)} drinks"):
        for drink in drinks:
            print(await order(drink, port))  # wait for each drink before ordering the next


def main() -> None:
    parser = argparse.ArgumentParser(prog="python -m kitchen.client")
    parser.add_argument("drinks", nargs="*", help="the drinks to order (default: the morning rush)")
    parser.add_argument("--port", type=int, default=default_port(), help="the server's port (default 8470)")
    args = parser.parse_args()
    drinks = args.drinks or [rush_order.drink for rush_order in morning_rush()]
    try:
        asyncio.run(order_all(drinks, args.port))
    except ConnectionRefusedError:
        raise SystemExit(
            f"Can't reach the kitchen server on {HOST}:{args.port}. Start it first with python -m kitchen.server"
        ) from None


if __name__ == "__main__":
    main()
