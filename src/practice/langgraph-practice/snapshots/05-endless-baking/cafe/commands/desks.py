"""python -m cafe desks "REQUEST": send a request to the right desk (Lesson 3)."""

from cafe.desks import build

HELP = "send a request to the menu, bookings or orders desk"


def add_arguments(parser) -> None:
    parser.add_argument("request")


def run(args) -> None:
    for update in build().stream({"text": args.request}, stream_mode="updates"):
        for node, returned in update.items():
            print(f"{node}: {returned['answer'] if returned and 'answer' in returned else returned}")
