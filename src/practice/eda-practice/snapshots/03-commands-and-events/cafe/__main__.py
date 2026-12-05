"""Run the café from the command line.

    python -m cafe order latte scone --customer Ali
    python -m cafe order latte --break loyalty      pretend the loyalty scheme is down
    python -m cafe restock milk 5
    python -m cafe refund 1
    python -m cafe messages                         list every command and event, and who gets it
"""

import argparse
import sys

from cafe.app import build_cafe
from cafe.bus import NoHandler
from cafe.catalogue import print_catalogue
from cafe.messages import PlaceOrder, RefundOrder, RestockItem


def main(argv=None):
    parser = argparse.ArgumentParser(prog="python -m cafe", description="Run the Learn Café.")
    commands = parser.add_subparsers(dest="command", required=True)
    order = commands.add_parser("order", help="place an order at the till")
    order.add_argument("items", nargs="+")
    order.add_argument("--customer", help="the customer's name, for loyalty points")
    order.add_argument("--break", dest="broken", action="append", default=[], help="pretend a part is down")
    restock = commands.add_parser("restock", help="add stock to the stock room")
    restock.add_argument("thing")
    restock.add_argument("amount", type=int)
    refund = commands.add_parser("refund", help="refund an order")
    refund.add_argument("order_id", type=int)
    commands.add_parser("messages", help="list every command and event, and who receives it")
    args = parser.parse_args(argv)

    cafe = build_cafe()
    bus = cafe["bus"]
    if args.command == "messages":
        print_catalogue(bus)
        return 0
    for part in getattr(args, "broken", []):
        cafe[part].down = True
    try:
        if args.command == "order":
            bus.send(PlaceOrder(tuple(args.items), args.customer))
        elif args.command == "restock":
            bus.send(RestockItem(args.thing, args.amount))
        elif args.command == "refund":
            bus.send(RefundOrder(args.order_id))
    except (NoHandler, RuntimeError, ValueError) as error:
        print(f"Sorry: {error}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
