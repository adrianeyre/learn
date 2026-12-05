"""Pricing: pure functions that work out what a line of a receipt costs, in pence."""


def no_discount(unit_price, quantity):
    """The full price."""
    return unit_price * quantity


def staff_discount(unit_price, quantity):
    """25% off for the café's staff."""
    cost = unit_price * quantity
    return cost - cost * 25 // 100


def student_discount(unit_price, quantity):
    """10% off for students."""
    cost = unit_price * quantity
    return cost - cost * 10 // 100


def two_for_one(unit_price, quantity):
    """Pay for one item in every two: three scones cost the same as two."""
    return unit_price * (quantity - quantity // 2)


# Each discount code, and the function that prices a line with it.
DISCOUNTS = {
    "": no_discount,
    "STAFF": staff_discount,
    "STUDENT": student_discount,
    "TWOFORONE": two_for_one,
}


def line_price(unit_price, quantity, discount):
    """What quantity items at unit_price cost, in pence, after a discount code ("" for none)."""
    price = DISCOUNTS.get(discount, no_discount)
    return price(unit_price, quantity)
