"""Run the café from the command line.

    python -m cafe order latte scone --customer Ali
    python -m cafe order latte --break loyalty      pretend the loyalty scheme is down
"""

import argparse
import sys

from cafe.app import build_cafe


def main(argv=None):
    parser = argparse.ArgumentParser(prog="python -m cafe", description="Run the Learn Café.")
    commands = parser.add_subparsers(dest="command", required=True)
    order = commands.add_parser("order", help="place an order at the till")
    order.add_argument("items", nargs="+")
    order.add_argument("--customer", help="the customer's name, for loyalty points")
    order.add_argument("--break", dest="broken", action="append", default=[], help="pretend a part is down")
    args = parser.parse_args(argv)

    cafe = build_cafe()
    for part in args.broken:
        cafe[part].down = True
    try:
        cafe["till"].place_order(args.items, args.customer)
    except (RuntimeError, ValueError) as error:
        print(f"Sorry: the order failed: {error}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
