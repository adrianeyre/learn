"""The lines of the day's receipts, and reading them from a sales file."""

import csv
from dataclasses import dataclass, replace


@dataclass(frozen=True)
class Sale:
    """One line of a receipt: how many of an item were sold, when, and with which discount code ("" for none)."""

    receipt: str
    time: str
    item: str
    quantity: int
    discount: str


def tidy(sale):
    """A new sale like this one, with the item name in lower case and no spaces around it."""
    return replace(sale, item=sale.item.strip().lower())


def read_sales(path):
    """Yield every line of every receipt in a sales file, one at a time, as it's needed."""
    with open(path, newline="") as file:
        for row in csv.DictReader(file):
            yield tidy(Sale(row["receipt"], row["time"], row["item"], int(row["quantity"]), row["discount"]))


def load_sales(path):
    """Every line of every receipt in a sales file, all at once."""
    return tuple(read_sales(path))
