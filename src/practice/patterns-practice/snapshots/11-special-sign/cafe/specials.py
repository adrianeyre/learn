"""The chalkboard by the door, showing today's special."""

from cafe.money import format_price


def special_sign(drink):
    return f"Today's special: {drink.description()}, only {format_price(drink.cost())}"
