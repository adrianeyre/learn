"""Run the till from a terminal: python -m cafe order latte croissant --user C42"""

import argparse

from cafe.system import PRODUCTS, System


def main():
    parser = argparse.ArgumentParser(prog="python -m cafe")
    parser.add_argument("command", choices=["order"])
    parser.add_argument("products", nargs="+", choices=sorted(PRODUCTS))
    parser.add_argument("--user", default="walk-in")
    args = parser.parse_args()

    system = System()
    total = system.process(args.user, args.products)
    print(f"Order for {args.user}: {', '.join(args.products)}")
    print(f"Total: £{total:.2f}")
    print(f"Points: {system.points.get(args.user, 0)}")
    for o in system.pending:
        print(f"Ordered from supplier: {o['amount']} {o['item']}")


main()
