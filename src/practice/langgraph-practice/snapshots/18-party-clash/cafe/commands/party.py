"""python -m cafe party PEOPLE ITEM ...: can the café feed this many people? (Lesson 10)."""

from langgraph.errors import InvalidUpdateError

from cafe.party import build
from cafe.shop import MENU

HELP = "check a table and one of each item for a party, all at the same time"


def add_arguments(parser) -> None:
    parser.add_argument("people", type=int)
    parser.add_argument("items", nargs="+", choices=MENU, metavar="ITEM")


def run(args) -> int:
    try:
        print(build().invoke({"people": args.people, "items": args.items})["report"])
    except InvalidUpdateError as error:
        print(f"InvalidUpdateError: {str(error).splitlines()[0]}")
        return 1
    return 0
