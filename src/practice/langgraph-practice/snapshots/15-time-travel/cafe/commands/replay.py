"""python -m cafe replay THREAD CHECKPOINT: run a takeaway order again from a checkpoint (Lesson 7)."""

from cafe import shop
from cafe.saving import checkpointer, thread
from cafe.takeaway import build
from cafe.time_travel import replay

HELP = "run a takeaway order again from one of its checkpoints"


def add_arguments(parser) -> None:
    parser.add_argument("thread")
    parser.add_argument("checkpoint", type=int)


def run(args) -> None:
    shop.open_saved()
    done = replay(build(checkpointer()), thread(args.thread), args.checkpoint)
    print(f"{done['order_id']}: {done['quantity']} × {done['item']}, {done['total']}")
