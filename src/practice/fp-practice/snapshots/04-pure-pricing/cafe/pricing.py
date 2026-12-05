"""Pricing: pure functions that work out what a line of a receipt costs, in pence."""


def line_price(unit_price, quantity, discount):
    """What quantity items at unit_price cost, in pence, after a discount code ("" for none)."""
    cost = unit_price * quantity
    if discount == "STAFF":
        cost = cost - cost * 25 // 100
    elif discount == "STUDENT":
        cost = cost - cost * 10 // 100
    elif discount == "TWOFORONE":
        cost = unit_price * (quantity - quantity // 2)
    return cost
