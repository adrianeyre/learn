"""The loyalty scheme: every order earns a point, and the receipt shows each customer's total.

The points live in the café's loyalty database, which here is pretend: reading a page of it takes 10 ms, as a
real database on another computer might.
"""

import time

PAGE_SIZE = 100
READ_SECONDS = 0.010

# How many orders each customer has made before today. C-1004 has been coming every day for years.
PAST_ORDERS = {"C-1001": 140, "C-1002": 35, "C-1003": 260, "C-1004": 6000, "C-1005": 90, "C-1006": 12}


# Each customer's points balance, kept in one row of its own. Counting every past order, a page at a time, made
# regulars wait longest: C-1004's 6,000 orders took 61 reads. Reading the balance is always one read.
BALANCES = dict(PAST_ORDERS)


def read_balance(customer):
    """The customer's points balance: one row from the loyalty database."""
    time.sleep(READ_SECONDS)
    return BALANCES.get(customer, 0)


def points(customer):
    """(points, pages read): read the balance, whoever the customer is."""
    return read_balance(customer), 1
