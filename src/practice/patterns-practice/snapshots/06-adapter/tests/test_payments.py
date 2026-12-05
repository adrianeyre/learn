from unittest.mock import Mock

from cafe.payments import AcmeCardReader, HouseCardReader
from cafe.till import Till
from vendor.acme_pay import AcmeTerminal


def test_the_house_reader_approves_up_to_100_pounds():
    assert HouseCardReader().charge(10000) is True


def test_the_house_reader_declines_over_100_pounds():
    assert HouseCardReader().charge(10001) is False


def test_the_adapter_turns_pence_into_acme_pounds():
    terminal = Mock(spec=AcmeTerminal)
    terminal.request_payment.return_value = {"status": "APPROVED", "reference": "ACME-0001"}

    AcmeCardReader(terminal).charge(320)

    terminal.request_payment.assert_called_once_with("3.20", "GBP")


def test_the_adapter_says_yes_when_acme_approves():
    assert AcmeCardReader(AcmeTerminal()).charge(10000) is True


def test_the_adapter_says_no_when_acme_declines():
    assert AcmeCardReader(AcmeTerminal()).charge(10001) is False


def test_the_till_takes_payment_through_the_adapter():
    till = Till(AcmeCardReader(AcmeTerminal()))
    till.new_order()
    till.add_drink("tea")
    assert till.pay() is True
