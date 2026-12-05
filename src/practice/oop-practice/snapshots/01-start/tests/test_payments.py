import pytest

from cafe.payments import take_payment


def test_pay_by_card():
    assert take_payment("card", 890) == ["Paid by card       £8.90"]


def test_pay_in_cash():
    assert take_payment("cash", 890) == ["Paid in cash       £8.90"]


def test_a_voucher_pays_up_to_three_pounds_and_a_card_pays_the_rest():
    assert take_payment("voucher", 890) == ["Loyalty voucher   -£3.00", "Paid by card       £5.90"]


def test_a_voucher_can_pay_for_everything():
    assert take_payment("voucher", 220) == ["Loyalty voucher   -£2.20"]


def test_an_unknown_way_to_pay_is_an_error():
    with pytest.raises(ValueError):
        take_payment("cheque", 890)
