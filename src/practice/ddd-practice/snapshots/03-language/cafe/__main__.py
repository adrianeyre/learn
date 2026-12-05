"""Run the Till from a terminal: python -m cafe order latte croissant --customer C42"""

import argparse

from cafe.till import MENU, Till


def main():
    parser = argparse.ArgumentParser(prog="python -m cafe")
    parser.add_argument("command", choices=["order"])
    parser.add_argument("menu_items", nargs="+", choices=sorted(MENU))
    parser.add_argument("--customer", default="walk-in")
    args = parser.parse_args()

    till = Till()
    total = till.place_order(args.customer, args.menu_items)
    print(f"Order for {args.customer}: {', '.join(args.menu_items)}")
    print(f"Total: £{total:.2f}")
    print(f"Stamps: {till.stamps.get(args.customer, 0)}")
    for purchase_order in till.purchase_orders:
        print(f"Purchase Order raised: {purchase_order['amount']} {purchase_order['ingredient']}")


main()
