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


def load_sales(path):
    """Read every line of every receipt in a sales file."""
    sales = []
    with open(path, newline="") as file:
        for row in csv.DictReader(file):
            sale = Sale(row["receipt"], row["time"], row["item"], int(row["quantity"]), row["discount"])
            sales.append(tidy(sale))
    return tuple(sales)
