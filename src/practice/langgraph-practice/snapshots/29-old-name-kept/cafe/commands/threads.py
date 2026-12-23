"""python -m cafe threads [--delete THREAD]: every saved conversation, and tidying up old ones (Lesson 16)."""

from collections import Counter

from cafe.saving import checkpointer

HELP = "list every saved conversation, or delete one"


def add_arguments(parser) -> None:
    parser.add_argument("--delete", metavar="THREAD", help="delete a conversation and all its checkpoints")


def run(args) -> None:
    saved = checkpointer()
    if args.delete:
        saved.delete_thread(args.delete)
        print(f"Deleted {args.delete}.")
        return
    counts = Counter(checkpoint.config["configurable"]["thread_id"] for checkpoint in saved.list(None))
    for name, checkpoints in sorted(counts.items()):
        print(f"{name}: {checkpoints} checkpoints")
    if not counts:
        print("Nothing is saved.")
