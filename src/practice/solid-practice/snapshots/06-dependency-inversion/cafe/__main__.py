"""Take one order from the command line, for example:

    python -m cafe latte scone --discount STAFF --pay cash:10.00
"""

import argparse
import sys

from cafe.app import build_order_service
from cafe.payments import payment_from_text


def main(argv=None):
    parser = argparse.ArgumentParser(prog="python -m cafe", description="Take an order at the Learn Café.")
    parser.add_argument("items", nargs="+", help="what the customer wants, e.g. latte scone")
    parser.add_argument("--discount", help="a discount code, e.g. STAFF or HAPPYHOUR")
    parser.add_argument("--pay", default="card", help="card, cash:AMOUNT or giftcard:BALANCE (default: card)")
    args = parser.parse_args(argv)
    try:
        build_order_service().place_order(args.items, args.discount, payment_from_text(args.pay))
    except ValueError as error:
        print(f"Sorry: {error}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
