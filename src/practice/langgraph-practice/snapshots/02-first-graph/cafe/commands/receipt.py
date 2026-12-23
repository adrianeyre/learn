"""python -m cafe receipt ITEM: run the two-node graph once (Lesson 1)."""

from cafe.receipt import build
from cafe.shop import MENU

HELP = "write a receipt for one item, with a two-node graph"


def add_arguments(parser) -> None:
    parser.add_argument("item", choices=MENU, metavar="ITEM", help="something on the menu, such as tea")


def run(args) -> None:
    state = build().invoke({"item": args.item})
    for key, value in state.items():
        print(f"{key}: {value}")
