"""Ways to pay. Each one is a PaymentMethod."""

from abc import ABC, abstractmethod

from cafe.formatting import PriceFormatter, row


class PaymentMethod(ABC):
    """A way to pay. You can't make a PaymentMethod itself: only one of the classes below."""

    @abstractmethod
    def pay(self, total: int) -> list[str]:
        """Take payment for the total, in pence, and return the lines for the receipt."""


class Card(PaymentMethod):
    def pay(self, total: int) -> list[str]:
        return [row("Paid by card", PriceFormatter().format(total))]


class Cash(PaymentMethod):
    def pay(self, total: int) -> list[str]:
        return [row("Paid in cash", PriceFormatter().format(total))]


class LoyaltyVoucher(PaymentMethod):
    """A loyalty voucher pays for up to its value, £3 unless you say otherwise. A card pays the rest."""

    def __init__(self, value: int = 300) -> None:
        self.value = value

    def pay(self, total: int) -> list[str]:
        covered = min(total, self.value)
        lines = [row("Loyalty voucher", "-" + PriceFormatter().format(covered))]
        if total > covered:
            lines += Card().pay(total - covered)
        return lines


PAYMENT_METHODS: dict[str, PaymentMethod] = {"card": Card(), "cash": Cash(), "voucher": LoyaltyVoucher()}


def payment_method(name: str) -> PaymentMethod:
    """Return the way to pay with this name."""
    if name not in PAYMENT_METHODS:
        raise ValueError(f"{name!r} isn't a way to pay: use card, cash or voucher")
    return PAYMENT_METHODS[name]
