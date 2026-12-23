"""python -m cafe approve THREAD: say yes to what a paused conversation is waiting for (Lesson 6)."""

from cafe.deciding import decide

HELP = "say yes to what a paused conversation is waiting for"


def add_arguments(parser) -> None:
    parser.add_argument("thread")
    parser.add_argument("--amount", type=int, metavar="PENCE", help="approve a different amount")


def run(args) -> int:
    if args.amount is None:
        return decide(args.thread, {"type": "approve"})
    return decide(args.thread, {"type": "edit", "changes": {"amount_pence": args.amount}})
