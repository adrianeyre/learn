"""Discounts. Each one is a plain function: it takes the subtotal and returns the new total."""


def no_discount(subtotal):
    return subtotal


def happy_hour(subtotal):
    """20% off, from 3pm to 5pm."""
    return subtotal - subtotal * 20 // 100


def loyalty(subtotal):
    """£1 off for loyalty card holders."""
    return max(subtotal - 100, 0)


def staff(subtotal):
    """Staff pay half price."""
    return subtotal // 2


def name_of(discount):
    """A discount's name for the till screen, such as "happy hour"."""
    return discount.__name__.replace("_", " ")
