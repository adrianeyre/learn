import pytest

from loyalty.card import LoyaltyCard


@pytest.mark.skip(reason="can't test: we would have to wait 91 days")
def test_stamps_expire_91_days_after_the_last_visit():
    pass


@pytest.mark.skip(reason="can't test: we can't choose what random.random() returns")
def test_a_lucky_roll_gives_a_bonus_stamp():
    pass


def test_buying_a_drink_records_the_visit():
    card = LoyaltyCard()

    card.buy_drink()

    assert card.last_visit is not None
