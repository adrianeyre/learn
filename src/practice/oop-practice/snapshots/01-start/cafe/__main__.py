"""python -m cafe ITEM[=HOW_MANY] ... [--pay card|cash|voucher]"""

import argparse

from cafe.orders import order_total, parse_words
from cafe.payments import take_payment
from cafe.receipts import receipt


def main() -> None:
    parser = argparse.ArgumentParser(prog="python -m cafe", description="Print a receipt for an order.")
    parser.add_argument("items", nargs="+", help="what to order, such as latte=2 scone")
    parser.add_argument("--pay", help="card, cash or voucher")
    args = parser.parse_args()
    order = parse_words(args.items)
    print(receipt(order))
    if args.pay:
        print("\n".join(take_payment(args.pay, order_total(order))))


if __name__ == "__main__":
    main()
