"""python -m cafe waiting THREAD: what a paused conversation is waiting for a person to decide (Lesson 6)."""

from cafe.agent import build
from cafe.deciding import requests
from cafe.saving import checkpointer, thread

HELP = "show what a paused conversation is waiting for"


def add_arguments(parser) -> None:
    parser.add_argument("thread")


def run(args) -> None:
    for request in requests(build(checkpointer()), thread(args.thread)) or ["Nothing is waiting."]:
        print(request if isinstance(request, str) else ", ".join(f"{k}: {v}" for k, v in request.items()))
