import pytest

from loyalty.card import LoyaltyCard, NoFreeDrinkError


def card_with_free_drinks(count):
    card = LoyaltyCard()
    for _ in range(count * 8):
        card.buy_drink()
    return card


def test_redeeming_a_free_drink_uses_it_up():
    card = card_with_free_drinks(1)

    card.redeem_free_drink()

    assert card.rewards == 0


def test_redeeming_one_of_two_free_drinks_leaves_one():
    card = card_with_free_drinks(2)

    card.redeem_free_drink()

    assert card.rewards == 1


def test_redeeming_a_free_drink_keeps_the_stamps():
    card = card_with_free_drinks(1)
    card.buy_drink()

    card.redeem_free_drink()

    assert card.stamps == 1


def test_redeeming_with_no_free_drinks_is_refused():
    card = LoyaltyCard()

    with pytest.raises(NoFreeDrinkError):
        card.redeem_free_drink()
