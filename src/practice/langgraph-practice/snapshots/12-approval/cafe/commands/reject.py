"""python -m cafe reject THREAD: say no to what a paused conversation is waiting for (Lesson 6)."""

from cafe.deciding import decide

HELP = "say no to what a paused conversation is waiting for"


def add_arguments(parser) -> None:
    parser.add_argument("thread")


def run(args) -> int:
    return decide(args.thread, {"type": "reject"})
