"""A driving adapter: the command line. It turns what you type into calls on the café, and prints the results."""

import argparse

from cafe.adapters.json_file import JsonFileOrderRepository
from cafe.adapters.memory import InMemoryOrderRepository
from cafe.app import Cafe
from cafe.ordering import MENU, OrderError


def main(argv=None):
    parser = argparse.ArgumentParser(prog="python -m cafe")
    parser.add_argument("command", choices=["order"])
    parser.add_argument("menu_items", nargs="+", choices=sorted(MENU))
    parser.add_argument("--customer", default="walk-in")
    parser.add_argument("--store", choices=["memory", "json"], default="memory", help="where Orders are kept")
    args = parser.parse_args(argv)

    orders = JsonFileOrderRepository("orders.json") if args.store == "json" else InMemoryOrderRepository()
    cafe = Cafe(orders)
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
        po_no = cafe.supplies.po_nos[purchase_order.ingredient]
        rc = cafe.supplies.rcs[purchase_order.ingredient]
        print(f"Purchase Order raised: {purchase_order} (SupplyCo PO_NO {po_no}, RC {rc})")
