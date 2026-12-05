"""Run the till in your terminal: python -m loyalty --card card-42 --drinks 3

Cards are kept in cards.json. You type the card id instead of tapping a card, and texts are printed
instead of sent.
"""

import argparse

from loyalty.service import LoyaltyService
from loyalty.store import JsonCardStore
from loyalty.till import Till


class TypedCardReader:
    """Stands in for the card reader: the card id comes from the command line."""

    def __init__(self, card_id):
        self.card_id = card_id

    def read_card_id(self):
        return self.card_id


class PrintedTextMessages:
    """Stands in for text messages: prints them instead of sending them."""

    def send(self, card_id, message):
        print(f"(text to {card_id}) {message}")


def main():
    parser = argparse.ArgumentParser(prog="python -m loyalty", description="Sell drinks at the Learn Café till.")
    parser.add_argument("--card", required=True, help="the loyalty card id, such as card-42")
    parser.add_argument("--drinks", type=int, default=1, help="how many drinks to sell (default: 1)")
    args = parser.parse_args()
    service = LoyaltyService(TypedCardReader(args.card), JsonCardStore("cards.json"), PrintedTextMessages())
    for line in Till(service).sell(args.drinks):
        print(line)


if __name__ == "__main__":
    main()
