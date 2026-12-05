"""Money helpers. Prices are whole pence, so sums never go wrong with floating point."""


def format_price(pence):
    """Show a price in pence as pounds and pence, such as £3.20."""
    pounds, pence = divmod(pence, 100)
    return f"£{pounds}.{pence:02d}"
