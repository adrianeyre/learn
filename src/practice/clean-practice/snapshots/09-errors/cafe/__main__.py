"""Print a Learn Café receipt from the command line, such as: python -m cafe latte=2 scone"""

import argparse

from cafe import loyalty
from cafe.errors import CafeError
from cafe.receipts import make_receipt


def main() -> None:
    parser = argparse.ArgumentParser(
        prog="python -m cafe", description="Print a Learn Café receipt."
    )
    parser.add_argument("items", nargs="+", help="what was ordered, such as latte or scone=2")
    parser.add_argument("--discount", help="STUDENT or STAFF")
    parser.add_argument("--card", help="a loyalty card number: try LC-0001, Sam's card")
    parser.add_argument("--kitchen", action="store_true", help="print the kitchen ticket instead")
    args = parser.parse_args()
    order: dict[str, int] = {}
    for word in args.items:
        if "=" in word:
            item, count = word.split("=")
            try:
                quantity = int(count)
            except ValueError:
                parser.error(f"{word}: how many must be a whole number, such as {item}=2")
            if quantity < 1:
                parser.error(f"{word}: order at least one {item}")
        else:
            item, quantity = word, 1
        order[item] = order.get(item, 0) + quantity
    # Sam's card, for trying things out
    sams_card = loyalty.new_card("LC-0001", "Sam")
    sams_card.stamps = 8
    card = None
    if args.card is not None:
        card = loyalty.find_card(args.card)
        if card is None:
            parser.error(f"there is no loyalty card {args.card}")
        loyalty.add_stamps(card, order)
    try:
        print(make_receipt(order, args.discount, card, args.kitchen))
    except CafeError as error:
        parser.error(str(error))


main()
