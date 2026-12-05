"""Questions the café asks of its data, each answered by one SQL query (Lesson 4 writes them).

A week is the seven days from `week_starting` (a Monday, as 'YYYY-MM-DD'). The sample data has two weeks of orders:
the weeks starting '2026-04-13' and '2026-04-20'.
"""


def lesson_4():
    return NotImplementedError("Lesson 4 builds this: see README.md")


def menu(conn, category):
    """[(name, price_pence), ...] for one category ('drink' or 'food'), cheapest first, then by name."""
    raise lesson_4()


def best_selling_drink(conn, week_starting):
    """(name, cups) of the drink with the most cups sold that week."""
    raise lesson_4()


def takings_by_day(conn, week_starting):
    """[('YYYY-MM-DD', pence), ...]: the money taken on each day of the week that had orders, in date order."""
    raise lesson_4()


def orders_per_customer(conn):
    """[(name, orders), ...] for every customer, even those with no orders yet: most orders first, then by name."""
    raise lesson_4()


def never_ordered(conn):
    """The names of menu items that are on no order at all, in name order."""
    raise lesson_4()
