"""Run the café from the command line.

    python -m cafe order latte scone --customer Ali
    python -m cafe order latte --break loyalty      pretend the loyalty scheme is down
    python -m cafe restock milk 5
    python -m cafe refund 1
    python -m cafe messages                         list every command and event, and who gets it
    python -m cafe rush 6 --baristas 2              a morning rush: publish/subscribe and a work queue
    python -m cafe checkout latte croissant --style choreography --sold-out croissant
                                                    pay first, then reserve stock; refund if it's sold out
"""

import argparse
import sys

from cafe.app import build_cafe
from cafe.bus import NoHandler
from cafe.catalogue import print_catalogue
from cafe.checkout import choreography, orchestration
from cafe.messages import PlaceOrder, RefundOrder, RestockItem
from cafe.rush import rush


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
    rush_parser = commands.add_parser("rush", help="a morning rush of drink orders")
    rush_parser.add_argument("orders", type=int)
    rush_parser.add_argument("--baristas", type=int, choices=[1, 2, 3], default=1)
    pay = commands.add_parser("checkout", help="take payment, reserve stock and make the order, as a saga")
    pay.add_argument("items", nargs="+")
    pay.add_argument("--style", choices=["choreography", "orchestration"], required=True)
    pay.add_argument("--sold-out", action="append", default=[], help="pretend an item has run out")
    args = parser.parse_args(argv)

    if args.command == "checkout":
        styles = {"choreography": choreography.checkout, "orchestration": orchestration.checkout}
        try:
            styles[args.style](args.items, args.sold_out)
        except ValueError as error:
            print(f"Sorry: {error}")
            return 1
        return 0
    if args.command == "rush":
        rush(args.orders, args.baristas)
        return 0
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
