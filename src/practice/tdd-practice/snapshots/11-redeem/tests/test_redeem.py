import pytest

from loyalty.card import LoyaltyCard, NoFreeDrinkError


def test_1():
    c = LoyaltyCard()
    for i in range(8):
        c.buy_drink()
    c.redeem_free_drink()
    assert c.rewards == 0
    for i in range(8):
        c.buy_drink()
    assert c.rewards == 1
    c.redeem_free_drink()
    assert c.rewards == 0


def test_2():
    c = LoyaltyCard()
    with pytest.raises(NoFreeDrinkError):
        c.redeem_free_drink()


def test_redeem_stuff():
    c = LoyaltyCard()
    for i in range(16):
        c.buy_drink()
    c.redeem_free_drink()
    assert c.rewards == 1
    assert c.stamps == 0
