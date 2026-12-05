"""Pricing: pure functions that work out what a line of a receipt costs, in pence."""


def line_price(unit_price, quantity, discount):
    """What quantity items at unit_price cost, in pence, after a discount code ("" for none)."""
    cost = unit_price * quantity
    if discount == "STAFF":
        cost = round(cost * 0.75)
    elif discount == "STUDENT":
        cost = round(cost * 0.9)
    elif discount == "TWOFORONE":
        cost = unit_price * (quantity - quantity // 2)
    return cost
