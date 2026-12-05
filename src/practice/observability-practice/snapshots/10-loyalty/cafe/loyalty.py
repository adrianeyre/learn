"""The loyalty scheme: every order earns a point, and the receipt shows each customer's total.

The points live in the café's loyalty database, which here is pretend: reading a page of it takes 10 ms, as a
real database on another computer might.
"""

import time

PAGE_SIZE = 100
READ_SECONDS = 0.010

# How many orders each customer has made before today. C-1004 has been coming every day for years.
PAST_ORDERS = {"C-1001": 140, "C-1002": 35, "C-1003": 260, "C-1004": 6000, "C-1005": 90, "C-1006": 12}


def read_page(customer, page):
    """One page of the customer's past orders from the loyalty database: up to PAGE_SIZE of them."""
    time.sleep(READ_SECONDS)
    total = PAST_ORDERS.get(customer, 0)
    return min(PAGE_SIZE, max(0, total - page * PAGE_SIZE))


def points(customer):
    """(points, pages read): one point for every past order, counted a page at a time."""
    total, page = 0, 0
    while True:
        found = read_page(customer, page)
        total += found
        page += 1
        if found < PAGE_SIZE:
            return total, page
