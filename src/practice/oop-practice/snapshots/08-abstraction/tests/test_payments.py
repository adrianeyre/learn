import pytest

from cafe.payments import Card, Cash, LoyaltyVoucher, PaymentMethod, payment_method


def test_pay_by_card():
    assert Card().pay(890) == ["Paid by card       £8.90"]


def test_pay_in_cash():
    assert Cash().pay(890) == ["Paid in cash       £8.90"]


def test_a_voucher_pays_up_to_three_pounds_and_a_card_pays_the_rest():
    assert LoyaltyVoucher().pay(890) == ["Loyalty voucher   -£3.00", "Paid by card       £5.90"]


def test_a_voucher_can_pay_for_everything():
    assert LoyaltyVoucher().pay(220) == ["Loyalty voucher   -£2.20"]


def test_finds_a_way_to_pay_by_name():
    assert isinstance(payment_method("voucher"), LoyaltyVoucher)


def test_an_unknown_way_to_pay_is_an_error():
    with pytest.raises(ValueError):
        payment_method("cheque")


def test_a_payment_method_must_be_one_of_its_subclasses():
    with pytest.raises(TypeError):
        PaymentMethod()  # type: ignore[abstract]
