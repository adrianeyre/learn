"""The imperative shell: the only code that reads files, writes files, prints or looks at the clock.

It reads what the pure core needs, hands it over, and does what the core's answer says. Everything else is in
menu.py, sales.py, pricing.py and report.py, which only take values and return values.
"""

import csv
from datetime import datetime
from itertools import chain

from cafe.menu import parse_prices
from cafe.report import audit_lines, price_all, report_lines
from cafe.sales import parse_sale

PRICES_FILE = "data/prices.csv"
AUDIT_FILE = "audit.log"


def read_rows(path):
    """Yield each row of a CSV file as a dictionary, one at a time, as it's needed."""
    with open(path, newline="") as file:
        yield from csv.DictReader(file)


def read_sales(*paths):
    """Yield every line of every receipt in one or more sales files, one file after another."""
    return map(parse_sale, chain.from_iterable(map(read_rows, paths)))


def read_prices(path=PRICES_FILE):
    """Read the price list: each item's price, in pence."""
    return parse_prices(read_rows(path))


def append_lines(path, lines):
    """Add lines to the end of a text file."""
    with open(path, "a") as file:
        file.writelines(f"{line}\n" for line in lines)


def main(paths, audit_file=AUDIT_FILE, now=datetime.now):
    """Print the sales report for one or more sales files, and add their lines to the audit log."""
    prices = read_prices()
    append_lines(audit_file, audit_lines(price_all(prices, read_sales(*paths))))
    for line in report_lines(price_all(prices, read_sales(*paths)), now()):
        print(line)
