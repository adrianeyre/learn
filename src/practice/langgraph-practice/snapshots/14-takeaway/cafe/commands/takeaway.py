"""python -m cafe takeaway THREAD "MESSAGE": take an order from a text message (Lesson 7)."""

from cafe import shop
from cafe.saving import checkpointer, thread
from cafe.takeaway import build

HELP = "take an order from a text message, such as: 2 teas for table 4"


def add_arguments(parser) -> None:
    parser.add_argument("thread")
    parser.add_argument("message")


def run(args) -> None:
    shop.open_saved()
    done = build(checkpointer()).invoke({"text": args.message}, thread(args.thread))
    print(f"{done['order_id']}: {done['quantity']} × {done['item']}, {done['total']}")
