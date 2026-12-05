"""Print a Learn Café receipt from the command line, such as: python -m cafe latte=2 scone"""

import argparse

from cafe import loyalty
from cafe.errors import CafeError
from cafe.loyalty import LoyaltyCard
from cafe.receipts import gift_receipt, kitchen_ticket, make_receipt


def main() -> None:
    parser = _argument_parser()
    args = parser.parse_args()
    _give_sam_a_card()
    try:
        order = parse_order(args.items)
        if args.kitchen:
            print(kitchen_ticket(order))
            return
        if args.gift:
            print(gift_receipt(order))
            return
        card = _stamp_card(args.card, order)
        print(make_receipt(order, args.discount, card))
    except CafeError as error:
        parser.error(str(error))


def _argument_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="python -m cafe", description="Print a Learn Café receipt."
    )
    parser.add_argument("items", nargs="+", help="what was ordered, such as latte or scone=2")
    parser.add_argument("--discount", help="STUDENT or STAFF")
    parser.add_argument("--card", help="a loyalty card number: try LC-0001, Sam's card")
    parser.add_argument("--kitchen", action="store_true", help="print the kitchen ticket instead")
    parser.add_argument("--gift", action="store_true", help="print a gift receipt, without prices")
    return parser


def _give_sam_a_card() -> None:
    """Sam's card, with 8 stamps, for trying things out."""
    sams_card = loyalty.new_card("LC-0001", "Sam")
    sams_card.stamps = 8


def parse_order(words: list[str]) -> dict[str, int]:
    """Turn words such as ["latte=2", "scone"] into an order such as {"latte": 2, "scone": 1}.

    Raises CafeError if a number isn't a whole number of at least one.
    """
    order: dict[str, int] = {}
    for word in words:
        item, _, count = word.partition("=")
        order[item] = order.get(item, 0) + _parse_quantity(item, count or "1")
    return order


def _parse_quantity(item: str, count: str) -> int:
    try:
        quantity = int(count)
    except ValueError:
        raise CafeError(
            f"{item}={count}: how many must be a whole number, such as {item}=2"
        ) from None
    if quantity < 1:
        raise CafeError(f"{item}={count}: order at least one {item}")
    return quantity


def _stamp_card(card_number: str | None, order: dict[str, int]) -> LoyaltyCard | None:
    if card_number is None:
        return None
    card = loyalty.find_card(card_number)
    if card is None:
        raise CafeError(f"there is no loyalty card {card_number}")
    loyalty.add_stamps(card, order)
    return card


if __name__ == "__main__":
    main()
