"""python -m cafe fork THREAD CHECKPOINT --quantity N: change the past on a new branch (Lesson 7)."""

from cafe import shop
from cafe.saving import checkpointer, thread
from cafe.takeaway import build
from cafe.time_travel import fork

HELP = "change a takeaway order's quantity at a checkpoint, and carry on from there on a new branch"


def add_arguments(parser) -> None:
    parser.add_argument("thread")
    parser.add_argument("checkpoint", type=int)
    parser.add_argument("--quantity", type=int, required=True)


def run(args) -> None:
    shop.open_saved()
    done = fork(build(checkpointer()), thread(args.thread), args.checkpoint, {"quantity": args.quantity})
    print(f"{done['order_id']}: {done['quantity']} × {done['item']}, {done['total']}")
