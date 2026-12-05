"""Run the café from a terminal: python -m cafe order latte croissant --customer C42"""

import argparse

from cafe.app import Cafe
from cafe.ordering import MENU, OrderError


def main():
    parser = argparse.ArgumentParser(prog="python -m cafe")
    parser.add_argument("command", choices=["order"])
    parser.add_argument("menu_items", nargs="+", choices=sorted(MENU))
    parser.add_argument("--customer", default="walk-in")
    args = parser.parse_args()

    cafe = Cafe()
    try:
        order = cafe.place_order(args.customer, args.menu_items)
    except OrderError as error:
        parser.exit(1, f"Sorry: {error}\n")
    print(f"Order {order.number} for {args.customer}: {', '.join(str(line) for line in order.lines)}")
    print(f"Total: {order.total}")
    for event in cafe.events.published:
        print(f"Event: {event}")
    print(f"Stamps: {cafe.loyalty.card(args.customer).stamps}")
    for purchase_order in cafe.stockroom.purchase_orders:
        print(f"Purchase Order raised: {purchase_order}")


main()
