"""The Learn Café's tea stall at the Saturday market.

One person sells one drink, for cash, from a table. There's no menu to change, no loyalty card and no stockroom:
just a price, a box of tea bags and a notebook. So there's no domain model either. A function is enough.
"""

PRICE_PENCE = 210
TEA_BAGS = 80


def sell(cups, tea_bags=TEA_BAGS):
    """Sell some cups of tea. Returns what to charge, in pence, and how many tea bags are left."""
    if cups < 1:
        raise ValueError("sell at least one cup")
    if cups > tea_bags:
        raise ValueError(f"only {tea_bags} tea bags left")
    return cups * PRICE_PENCE, tea_bags - cups
