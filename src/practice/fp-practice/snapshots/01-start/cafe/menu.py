"""The café's price list, kept in data/prices.csv."""

import csv

PRICES_FILE = "data/prices.csv"


def load_prices():
    """Read the price list from the prices file: each item's price, in pence."""
    prices = {}
    with open(PRICES_FILE, newline="") as file:
        for row in csv.DictReader(file):
            prices[row["item"]] = int(row["price"])
    return prices
