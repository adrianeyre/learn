"""The lines of the day's receipts."""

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


def parse_sale(row):
    """A tidy sale from one row of a sales file."""
    return tidy(Sale(row["receipt"], row["time"], row["item"], int(row["quantity"]), row["discount"]))
