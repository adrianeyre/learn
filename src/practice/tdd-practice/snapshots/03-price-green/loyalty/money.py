"""Money in the Learn Café is counted in pence, so 320 means £3.20."""


def format_price(pence):
    """Show a price in pence as pounds and pence, such as £3.20."""
    return "£" + str(pence / 100) + "0"
