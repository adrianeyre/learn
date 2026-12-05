"""The café's price list."""


def parse_prices(rows):
    """Each item's price, in pence, from the rows of the price list."""
    return {row["item"]: int(row["price"]) for row in rows}
