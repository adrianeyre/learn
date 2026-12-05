"""Formatting prices and lines for the receipt and the menu."""

WIDTH = 24


def format_price(pence: int) -> str:
    """Return a price such as 890 as "£8.90"."""
    return f"£{pence // 100}.{pence % 100:02d}"


def row(left: str, right: str) -> str:
    """Return one line: words on the left, a price on the right."""
    return left.ljust(WIDTH - len(right) - 1) + " " + right
