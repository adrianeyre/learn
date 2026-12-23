"""python -m cafe party PEOPLE ITEM ...: can the café feed this many people? (Lesson 10)."""

from cafe.party import build, running
from cafe.shop import MENU

HELP = "check a table and one of each item for a party, all at the same time"


def add_arguments(parser) -> None:
    parser.add_argument("people", type=int)
    parser.add_argument("items", nargs="+", choices=MENU, metavar="ITEM")
    parser.add_argument("--at-once", type=int, metavar="N", help="the most nodes that may run at the same time")


def run(args) -> None:
    config = {"max_concurrency": args.at_once} if args.at_once else {}
    print(build().invoke({"people": args.people, "items": args.items}, config)["report"])
    print(f"({len(args.items)} items checked, up to {running.most} at once)")
