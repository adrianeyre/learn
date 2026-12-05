"""python -m kitchen.sequential: one barista makes the morning rush, one order after another."""

from kitchen.barista import make_drink
from kitchen.orders import morning_rush
from kitchen.stock import Stock
from kitchen.timer import stopwatch


def main() -> None:
    orders = morning_rush()
    stock = Stock({"milk": 20})
    with stopwatch(f"{len(orders)} orders"):
        for order in orders:
            print(make_drink(order, stock))
    print(f"Milk left: {stock.left('milk')} (started with 20, {len(orders)} drinks made)")


if __name__ == "__main__":
    main()
