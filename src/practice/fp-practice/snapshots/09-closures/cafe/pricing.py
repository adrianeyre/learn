"""Pricing: pure functions that work out what a line of a receipt costs, in pence."""

from functools import partial


def no_discount(unit_price, quantity):
    """The full price."""
    return unit_price * quantity


def take_percent_off(percent, unit_price, quantity):
    """The price of quantity items at unit_price, less percent per cent (rounded down to the penny)."""
    cost = unit_price * quantity
    return cost - cost * percent // 100


def percent_off(percent):
    """A discount function that takes percent per cent off. It's a closure: it remembers percent."""

    def discount(unit_price, quantity):
        return take_percent_off(percent, unit_price, quantity)

    return discount


def two_for_one(unit_price, quantity):
    """Pay for one item in every two: three scones cost the same as two."""
    return unit_price * (quantity - quantity // 2)


# Each discount code, and the function that prices a line with it. STAFF and STUDENT show two ways to make
# the same kind of function: a closure, and functools.partial.
DISCOUNTS = {
    "": no_discount,
    "STAFF": percent_off(25),
    "STUDENT": partial(take_percent_off, 10),
    "TWOFORONE": two_for_one,
}


def line_price(unit_price, quantity, discount):
    """What quantity items at unit_price cost, in pence, after a discount code ("" for none)."""
    price = DISCOUNTS.get(discount, no_discount)
    return price(unit_price, quantity)
