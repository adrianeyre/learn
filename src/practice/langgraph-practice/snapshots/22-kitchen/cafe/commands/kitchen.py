"""python -m cafe kitchen THREAD ITEM --mood MOOD: order from a kitchen that goes wrong on purpose (Lesson 12)."""

import asyncio

from langgraph.checkpoint.sqlite.aio import AsyncSqliteSaver

from cafe import shop
from cafe.kitchen import build
from cafe.pretend_kitchen import MOODS, KitchenBusy, PretendKitchen
from cafe.saving import thread
from cafe.shop import MENU, VAR

HELP = "send an order to a kitchen that can be flaky, silent or down, or stop part-way"


def add_arguments(parser) -> None:
    parser.add_argument("thread")
    parser.add_argument("item", nargs="?", choices=MENU, metavar="ITEM")
    parser.add_argument("--mood", choices=MOODS, default="fine", help="how the kitchen behaves (default: fine)")
    parser.add_argument("--resume", action="store_true", help="carry on from the thread's last checkpoint")


def run(args) -> int:
    if not args.resume and not args.item:
        print("Give an ITEM to order, or --resume to carry on.")
        return 2
    shop.open_saved()
    return asyncio.run(order(args))


async def order(args) -> int:
    VAR.mkdir(exist_ok=True)
    async with AsyncSqliteSaver.from_conn_string(str(VAR / "cafe.db")) as checkpointer:
        try:
            done = await build(checkpointer).ainvoke(
                None if args.resume else {"item": args.item},  # None means "carry on from the last checkpoint"
                thread(args.thread),
                context=PretendKitchen(args.mood),
                durability="sync",  # save each checkpoint before starting the next step
            )
        except KitchenBusy as error:
            print(f"KitchenBusy: {error}")
            return 1
    print(done["answer"])
    return 0
