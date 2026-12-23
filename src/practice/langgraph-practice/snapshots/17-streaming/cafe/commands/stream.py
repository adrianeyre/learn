"""python -m cafe stream "MESSAGE" --mode MODE: watch the agent work, in one or more stream modes (Lesson 9)."""

import asyncio

from cafe.agent import build
from cafe.streaming import MODES, describe

HELP = "send the agent one message, and print what each stream mode sends"


def add_arguments(parser) -> None:
    parser.add_argument("message")
    parser.add_argument("--mode", action="append", choices=MODES, required=True, help="repeat it to use several")
    parser.add_argument("--async", dest="use_async", action="store_true", help="use astream() instead of stream()")


def run(args) -> None:
    start = {"messages": [args.message]}
    if args.use_async:
        asyncio.run(watch(start, args.mode))
        return
    for mode, data in build().stream(start, stream_mode=args.mode):
        show(mode, data)


async def watch(start: dict, modes: list[str]) -> None:
    async for mode, data in build().astream(start, stream_mode=modes):
        show(mode, data)


def show(mode: str, data) -> None:
    line = describe(mode, data)
    if line:
        print(f"{mode}: {line}", flush=True)
