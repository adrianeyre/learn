"""The café's command line. Run `python -m cafe --help` to see the commands."""

import argparse
import logging
import sys

from cafe.loyalty import LoyaltyClub, points_for
from cafe.orders import load_orders
from cafe.receipts import format_receipt
from cafe.report import daily_report
from cafe.stock import REORDER_AT, STARTING_STOCK, amount, to_reorder, use
from cafe.till import checkout


def receipt(file: str) -> None:
    for number, order in enumerate(load_orders(file)):
        if number:
            print()
        print(format_receipt(order, checkout(order)))


def day(file: str) -> None:
    print(daily_report(load_orders(file)))


def stock(file: str) -> None:
    left = dict(STARTING_STOCK)
    for order in load_orders(file):
        left = use(left, order)
    print(f"{'Stock':<22}{'Left':>9}{'Reorder at':>12}")
    for ingredient, level in left.items():
        print(f"{ingredient:<22}{amount(ingredient, level):>9}{amount(ingredient, REORDER_AT[ingredient]):>12}")
    print(f"Reorder: {', '.join(to_reorder(left)) or 'nothing'}")


def points(card: str, files: list[str]) -> None:
    club = LoyaltyClub()
    for file in files:
        for order in load_orders(file):
            if order.card:
                club.add(order.card, points_for(checkout(order).total))
    print(f"{card}: {club.balance(card)} points")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="python -m cafe", description="The Learn Café's till.")
    parser.add_argument("--debug", action="store_true", help="show how each bill is worked out")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("receipt", help="print the receipt for every order in FILE").add_argument("file")
    commands.add_parser("day", help="the end-of-day report for a day of orders").add_argument("file")
    commands.add_parser("stock", help="the stock left after the orders in FILE").add_argument("file")
    points_command = commands.add_parser("points", help="a loyalty card's points from the orders in FILES")
    points_command.add_argument("card")
    points_command.add_argument("files", nargs="+")
    args = parser.parse_args(argv)
    logging.basicConfig(
        level=logging.DEBUG if args.debug else logging.WARNING,
        format="%(levelname)s %(name)s: %(message)s",
    )

    if args.command == "receipt":
        receipt(args.file)
    elif args.command == "day":
        day(args.file)
    elif args.command == "stock":
        stock(args.file)
    else:
        points(args.card, args.files)
    return 0


if __name__ == "__main__":
    sys.exit(main())
