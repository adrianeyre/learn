"""python -m cafe till: everything that really happened today: orders, bookings and refunds (Lesson 6)."""

from cafe import shop

HELP = "print the till roll: every order, booking and refund that really happened"


def add_arguments(parser) -> None:
    pass


def run(args) -> None:
    for line in shop.open_saved().till or ["(nothing yet)"]:
        print(line)
