"""python -m cafe history THREAD: every checkpoint of a takeaway order, oldest first (Lesson 7)."""

from cafe.saving import checkpointer, thread
from cafe.takeaway import build
from cafe.time_travel import history

HELP = "list every checkpoint of a takeaway order: what was known, and what runs next"


def add_arguments(parser) -> None:
    parser.add_argument("thread")


def run(args) -> None:
    checkpoints = history(build(checkpointer()), thread(args.thread))
    number_of = {c.config["configurable"]["checkpoint_id"]: n for n, c in enumerate(checkpoints, start=1)}
    for number, checkpoint in enumerate(checkpoints, start=1):
        known = ", ".join(f"{key}={value}" for key, value in checkpoint.values.items() if key != "text")
        parent = checkpoint.parent_config and number_of[checkpoint.parent_config["configurable"]["checkpoint_id"]]
        branch = f"  (from checkpoint {parent})" if parent and parent != number - 1 else ""
        print(f"{number:>2}  next: {', '.join(checkpoint.next) or '-':<12}  {known or '-'}{branch}")
