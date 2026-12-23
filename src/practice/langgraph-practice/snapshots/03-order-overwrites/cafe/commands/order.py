"""python -m cafe order FOOD DRINK: watch two nodes write to the same state (Lesson 2)."""

from cafe.order import build
from cafe.shop import MENU

HELP = "take an order for some food and a drink, printing what each node returns"


def add_arguments(parser) -> None:
    parser.add_argument("food", choices=MENU, metavar="FOOD")
    parser.add_argument("drink", choices=MENU, metavar="DRINK")


def run(args) -> None:
    graph = build()
    order = {"food": args.food, "drink": args.drink}
    for update in graph.stream(order, stream_mode="updates"):
        for node, returned in update.items():
            print(f"{node} returned {returned}")
    for key, value in graph.invoke(order).items():
        print(f"final {key}: {value}")
