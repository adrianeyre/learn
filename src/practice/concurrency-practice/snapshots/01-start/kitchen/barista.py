"""What a barista does for each order."""

import time

from kitchen.menu import DRINKS, brew_seconds
from kitchen.orders import Order
from kitchen.stock import Stock


def brew(order: Order) -> str:
    """Brew one drink. The barista waits on the machine: no real work, just waiting, like a network call."""
    if order.drink not in DRINKS:
        raise ValueError(f"order {order.number}: we don't make {order.drink}")
    time.sleep(brew_seconds(order.drink))
    return f"order {order.number}: {order.drink}"


def make_drink(order: Order, stock: Stock) -> str:
    """Brew the drink, then pour its milk from the shared stock."""
    drink = brew(order)
    stock.take("milk")
    return drink
