"""Money in the Learn Café is counted in pence, so 320 means £3.20."""


def format_price(pence):
    """Show a price in pence as pounds and pence, such as £3.20."""
    pounds, pennies = divmod(pence, 100)
    return f"£{pounds}.{pennies:02d}"
