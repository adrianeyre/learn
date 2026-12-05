"""Taking payment. Each way to pay is a branch of one function."""

from cafe.receipts import format_price, row

VOUCHER_VALUE = 300


def take_payment(method: str, total: int) -> list[str]:
    """Return the receipt lines for paying the total with this method."""
    if method == "card":
        return [row("Paid by card", format_price(total))]
    elif method == "cash":
        return [row("Paid in cash", format_price(total))]
    elif method == "voucher":
        covered = min(total, VOUCHER_VALUE)
        lines = [row("Loyalty voucher", "-" + format_price(covered))]
        if total > covered:
            lines.append(row("Paid by card", format_price(total - covered)))
        return lines
    raise ValueError(f"{method!r} isn't a way to pay: use card, cash or voucher")
