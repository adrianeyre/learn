from cafe.payments import CardPayment, CashPayment, GiftCardPayment


def test_card_payments_are_approved():
    assert CardPayment().pay(320).approved


def test_cash_gives_change():
    result = CashPayment(500).pay(320)
    assert result.approved
    assert result.message == "Paid £5.00 cash, change £1.80"


def test_not_enough_cash_is_declined():
    assert not CashPayment(100).pay(320).approved


def test_a_gift_card_pays_from_its_balance():
    card = GiftCardPayment(1000)
    assert card.pay(320).approved
    assert card.balance == 680


def test_a_gift_card_without_enough_balance_is_declined():
    card = GiftCardPayment(100)
    result = card.pay(320)
    assert not result.approved
    assert result.message == "gift card balance £1.00 is too low"
    assert card.balance == 100
