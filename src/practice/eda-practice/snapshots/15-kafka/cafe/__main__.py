"""Run the café from the command line.

    python -m cafe order latte scone --customer Ali
    python -m cafe order latte --break loyalty      pretend the loyalty scheme is down
    python -m cafe order latte --deliver twice      deliver every event twice (or: newest-first)
    python -m cafe restock milk 5
    python -m cafe refund 1
    python -m cafe points Ali                       work out Ali's points from the event store
    python -m cafe goodwill Ali 10 "Latte was cold"  give points to say sorry
    python -m cafe log                              print every event in the store
    python -m cafe dashboard                        show the dashboard (the read model)
    python -m cafe project                          bring the dashboard up to date from new events
    python -m cafe rebuild                          throw the dashboard away and rebuild it from every event
    python -m cafe trace 1                          follow order 1 through the café
    python -m cafe dead-letters                     list deliveries that failed
    python -m cafe retry                            try every dead letter again
    python -m cafe serve kitchen                    with CAFE_BUS=kafka: run one part, reading its events from Kafka
    python -m cafe reset                            delete the event store and dashboard, and start again
    python -m cafe messages                         list every command and event, and who gets it
    python -m cafe rush 6 --baristas 2              a morning rush: publish/subscribe and a work queue
    python -m cafe checkout latte croissant --style choreography --sold-out croissant
                                                    pay first, then reserve stock; refund if it's sold out
"""

import argparse
import json
import os
import sys

from cafe import dashboard
from cafe.app import build_cafe
from cafe.bus import NoHandler
from cafe.catalogue import print_catalogue
from cafe.checkout import choreography, orchestration
from cafe.messages import GiveGoodwillPoints, PlaceOrder, RefundOrder, RestockItem
from cafe.rush import rush
from cafe.store import from_record
from cafe.trace import trace


def kafka_bus(args):
    """With CAFE_BUS=kafka, each part runs as its own program and keeps its own files in CAFE_DATA."""
    from cafe.deadletters import DeadLetters
    from cafe.kafka_bus import KafkaBus  # only needed with Kafka, so confluent-kafka is only installed for it
    from cafe.store import EventStore

    service = args.part if args.command == "serve" else "till"
    data = os.environ.get("CAFE_DATA", ".")
    store = EventStore(os.path.join(data, f"{service}-events.jsonl"), prefix=service)
    letters = DeadLetters(os.path.join(data, f"{service}-dead-letters.jsonl"))
    return KafkaBus(service, store, letters, os.environ.get("KAFKA_BOOTSTRAP_SERVERS", "kafka:9092"))


def main(argv=None):
    parser = argparse.ArgumentParser(prog="python -m cafe", description="Run the Learn Café.")
    commands = parser.add_subparsers(dest="command", required=True)
    order = commands.add_parser("order", help="place an order at the till")
    order.add_argument("items", nargs="+")
    order.add_argument("--customer", help="the customer's name, for loyalty points")
    order.add_argument("--break", dest="broken", action="append", default=[], help="pretend a part is down")
    order.add_argument("--deliver", choices=["in-order", "twice", "newest-first"], default="in-order")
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
    points = commands.add_parser("points", help="a customer's loyalty points, from the event store")
    points.add_argument("customer")
    goodwill = commands.add_parser("goodwill", help="give a customer points to say sorry")
    goodwill.add_argument("customer")
    goodwill.add_argument("points", type=int)
    goodwill.add_argument("reason")
    commands.add_parser("log", help="print every event in the event store")
    commands.add_parser("dashboard", help="show the dashboard, from dashboard.json only")
    commands.add_parser("project", help="apply new events to the dashboard")
    commands.add_parser("rebuild", help="rebuild the dashboard from every event")
    trace_parser = commands.add_parser("trace", help="follow one order through the café")
    trace_parser.add_argument("order_id", type=int)
    commands.add_parser("dead-letters", help="list deliveries that failed")
    commands.add_parser("retry", help="deliver every dead letter again")
    serve = commands.add_parser("serve", help="run one part of the café on its own, reading from Kafka")
    serve.add_argument("part", choices=["kitchen", "screen", "stock", "loyalty"])
    commands.add_parser("reset", help="delete the event store, the dashboard and the dead letters")
    args = parser.parse_args(argv)
    store = os.environ.get("CAFE_STORE", "cafe-events.jsonl")
    board = os.environ.get("CAFE_DASHBOARD", "dashboard.json")
    letters = os.environ.get("CAFE_DEAD_LETTERS", "dead-letters.jsonl")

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
    if args.command == "reset":
        for path in (store, board, letters):
            if os.path.exists(path):
                os.remove(path)
        print(f"Deleted {store}, {board} and {letters}: the café starts again with no events")
        return 0
    if args.command == "dashboard":
        dashboard.show(board)  # the query side reads only its own model, never the event store
        return 0
    bus = None
    if os.environ.get("CAFE_BUS") == "kafka":
        bus = kafka_bus(args)
    elif args.command == "serve":
        print("Sorry: serve needs Kafka. Run it with CAFE_BUS=kafka (Lesson 11's compose.yaml does this for you)")
        return 1
    cafe = build_cafe(store, getattr(args, "deliver", "in-order"), letters, bus)
    if args.command == "serve":
        cafe["bus"].run()
        return 0
    dead = cafe["bus"].dead_letters
    if args.command == "trace":
        return trace(cafe["bus"], dead, args.order_id)
    if args.command == "dead-letters":
        for letter in dead.letters:
            print(f"{letter['event_id']} {letter['type']} → {letter['handler']}: {letter['error']}")
        print(f"{len(dead.letters)} dead letter{'' if len(dead.letters) == 1 else 's'}")
        return 0
    if args.command == "retry":
        events = {r["id"]: r for r in cafe["bus"].store.records}
        for letter in list(dead.letters):
            try:
                cafe["bus"].retry(letter["handler"], from_record(events[letter["event_id"]]))
            except Exception as error:
                print(f"✗ {letter['handler']} failed on {letter['event_id']} again: {error}")
                continue
            dead.remove(letter)
            print(f"retry: {letter['handler']} handled {letter['event_id']} {letter['type']}")
        return 0
    if args.command == "points":
        print(f"{args.customer} has {cafe['loyalty'].points(args.customer)} points")
        return 0
    if args.command in ("project", "rebuild"):
        if args.command == "rebuild" and os.path.exists(board):
            os.remove(board)
        dashboard.project(cafe["bus"].store, board)
        return 0
    if args.command == "log":
        for record in cafe["bus"].store.records:
            print(record["id"], f"{record['type']} v{record['version']}", json.dumps(record["data"]))
        return 0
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
        elif args.command == "goodwill":
            bus.send(GiveGoodwillPoints(args.customer, args.points, args.reason))
        elif args.command == "refund":
            bus.send(RefundOrder(args.order_id))
    except (NoHandler, RuntimeError, ValueError) as error:
        print(f"Sorry: {error}")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
