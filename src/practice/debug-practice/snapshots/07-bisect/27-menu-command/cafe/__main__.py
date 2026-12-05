"""The café's command line. Run `python -m cafe --help` to see the commands."""

import argparse
import sys

from cafe.loyalty import LoyaltyClub, points_for
from cafe.menu import MENU, format_price
from cafe.orders import load_orders
from cafe.receipts import format_receipt
from cafe.report import daily_report
from cafe.stock import REORDER_AT, STARTING_STOCK, amount, to_reorder, use
from cafe.till import checkout


def menu() -> None:
    for section in dict.fromkeys(item.section for item in MENU.values()):
        print(section.title())
        for item in MENU.values():
            if item.section == section:
                print(f"  {item.name:<20}{format_price(item.price):>6}")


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
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("menu", help="print the menu")
    commands.add_parser("receipt", help="print the receipt for every order in FILE").add_argument("file")
    commands.add_parser("day", help="the end-of-day report for a day of orders").add_argument("file")
    commands.add_parser("stock", help="the stock left after the orders in FILE").add_argument("file")
    points_command = commands.add_parser("points", help="a loyalty card's points from the orders in FILES")
    points_command.add_argument("card")
    points_command.add_argument("files", nargs="+")
    args = parser.parse_args(argv)

    if args.command == "menu":
        menu()
    elif args.command == "receipt":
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
