"""Run the café from a terminal: python -m cafe order latte croissant --customer C42"""

import argparse

from cafe.app import Cafe
from cafe.ordering import MENU


def main():
    parser = argparse.ArgumentParser(prog="python -m cafe")
    parser.add_argument("command", choices=["order"])
    parser.add_argument("menu_items", nargs="+", choices=sorted(MENU))
    parser.add_argument("--customer", default="walk-in")
    args = parser.parse_args()

    cafe = Cafe()
    order = cafe.place_order(args.customer, args.menu_items)
    print(f"Order for {args.customer}: {', '.join(args.menu_items)}")
    print(f"Total: £{order['total']:.2f}")
    print(f"Stamps: {cafe.loyalty.stamps.get(args.customer, 0)}")
    for purchase_order in cafe.stockroom.purchase_orders:
        print(f"Purchase Order raised: {purchase_order['amount']} {purchase_order['ingredient']}")


main()
