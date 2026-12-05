from loyalty.card import LoyaltyCard


def test_buying_a_drink_adds_a_stamp():
    card = LoyaltyCard()

    card.buy_drink()

    assert card.stamps == 1
