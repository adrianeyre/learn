"""python -m cafe ITEM[=HOW_MANY] ... [--pay card|cash|voucher], or python -m cafe --menu"""

import argparse

from cafe.menu import MENU
from cafe.orders import Order
from cafe.payments import payment_method
from cafe.receipts import ReceiptPrinter


def main() -> None:
    parser = argparse.ArgumentParser(prog="python -m cafe", description="Print a receipt for an order.")
    parser.add_argument("items", nargs="*", help="what to order, such as latte=2 scone")
    parser.add_argument("--pay", help="card, cash or voucher")
    parser.add_argument("--menu", action="store_true", help="show the menu, cheapest first")
    args = parser.parse_args()
    if args.menu:
        print("MENU")
        print(*sorted(MENU), sep="\n")
        return
    if not args.items:
        parser.error("say what to order, such as latte=2 scone")
    try:
        order = Order.from_words(args.items)
        payment = payment_method(args.pay) if args.pay else None
    except (KeyError, ValueError) as error:
        parser.error(str(error.args[0]))
    print(ReceiptPrinter(order).print_receipt())
    if payment is not None:
        print("\n".join(payment.pay(order.total())))


if __name__ == "__main__":
    main()
