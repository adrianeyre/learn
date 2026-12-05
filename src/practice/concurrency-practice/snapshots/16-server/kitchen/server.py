"""python -m kitchen.server: the kitchen as a tiny server on your own computer, built on asyncio streams.

Send it the name of a drink on one line, and it answers on one line when the drink is ready: "READY latte", or
"SORRY we don't make milkshake". It only listens on 127.0.0.1, so nothing outside your computer can reach it.

    python -m kitchen.server               listens on port 8470
    python -m kitchen.server --port 9000   listens on port 9000 (or set KITCHEN_PORT=9000)
"""

import argparse
import asyncio
import contextlib
import os

from kitchen.menu import DRINKS, brew_seconds
from kitchen.stock import POUR_SECONDS

HOST = "127.0.0.1"


def default_port() -> int:
    return int(os.environ.get("KITCHEN_PORT", "8470"))


async def handle(reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
    """Serve one customer: read the drink they want, make it, and tell them it's ready."""
    drink = (await reader.readline()).decode().strip()
    try:
        if drink in DRINKS:
            await asyncio.sleep(brew_seconds(drink) + POUR_SECONDS)  # every customer waits at the same time
            answer = f"READY {drink}"
        else:
            answer = f"SORRY we don't make {drink}"
        writer.write(f"{answer}\n".encode())
        await writer.drain()
    except ConnectionError:
        pass  # the customer gave up and left before their drink was ready
    finally:
        writer.close()
        with contextlib.suppress(ConnectionError):
            await writer.wait_closed()


async def serve(port: int) -> None:
    server = await asyncio.start_server(handle, HOST, port)
    print(f"Kitchen server listening on {HOST}:{port} (Ctrl+C to stop)", flush=True)
    async with server:
        await server.serve_forever()


def main() -> None:
    parser = argparse.ArgumentParser(prog="python -m kitchen.server")
    parser.add_argument("--port", type=int, default=default_port(), help="the port to listen on (default 8470)")
    args = parser.parse_args()
    try:
        asyncio.run(serve(args.port))
    except KeyboardInterrupt:
        print("Kitchen server stopped")
    except OSError as error:
        raise SystemExit(f"Can't listen on {HOST}:{args.port}: {error.strerror}. Try another --port.") from None


if __name__ == "__main__":
    main()
