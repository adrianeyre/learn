"""Every payment method must keep the promise in PaymentMethod.pay, so the till can use any of them."""

import pytest

from cafe.payments import CardPayment, CashPayment, GiftCardPayment, PaymentResult


def every_payment_method_with(pence):
    return [CardPayment(), CashPayment(pence), GiftCardPayment(pence)]


@pytest.mark.parametrize("method", every_payment_method_with(100), ids=lambda method: type(method).__name__)
def test_it_never_raises_and_always_returns_a_result(method):
    assert isinstance(method.pay(1000), PaymentResult)


@pytest.mark.parametrize("method", every_payment_method_with(1000), ids=lambda method: type(method).__name__)
def test_it_approves_a_payment_it_can_cover(method):
    assert method.pay(320).approved
