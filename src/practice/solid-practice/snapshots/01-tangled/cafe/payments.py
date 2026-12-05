"""Ways to pay at the Learn Café."""

from abc import ABC, abstractmethod
from dataclasses import dataclass

from cafe.money import pence, pounds


@dataclass(frozen=True)
class PaymentResult:
    approved: bool
    message: str


class PaymentMethod(ABC):
    @abstractmethod
    def pay(self, amount):
        """Take `amount` pence and return a PaymentResult.

        The promise every payment method keeps: if the payment can't be taken,
        return a PaymentResult with approved=False. Never raise an error.
        """


class CardPayment(PaymentMethod):
    def pay(self, amount):
        return PaymentResult(True, "Paid by card")


class CashPayment(PaymentMethod):
    def __init__(self, given):
        self.given = given

    def pay(self, amount):
        if self.given < amount:
            return PaymentResult(False, f"not enough cash ({pounds(self.given)} given)")
        return PaymentResult(True, f"Paid {pounds(self.given)} cash, change {pounds(self.given - amount)}")


class GiftCardError(Exception):
    pass


class GiftCardPayment(PaymentMethod):
    def __init__(self, balance):
        self.balance = balance

    def pay(self, amount):
        if self.balance < amount:
            raise GiftCardError(f"gift card balance {pounds(self.balance)} is too low")
        self.balance -= amount
        return PaymentResult(True, f"Paid by gift card, {pounds(self.balance)} left")


def payment_from_text(text):
    """'card', 'cash:5.00' or 'giftcard:10.00' -> a PaymentMethod"""
    kind, _, amount = text.partition(":")
    if kind == "card":
        return CardPayment()
    if kind == "cash":
        return CashPayment(pence(amount))
    if kind == "giftcard":
        return GiftCardPayment(pence(amount))
    raise ValueError(f"{text} is not a way to pay")
