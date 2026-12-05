from loyalty.card import LoyaltyCard


def test_buying_a_drink_adds_a_stamp():
    card = LoyaltyCard()

    card.buy_drink()

    assert card.stamps == 1


def test_eight_drinks_earn_a_free_drink():
    card = LoyaltyCard()

    for _ in range(8):
        card.buy_drink()

    assert card.rewards == 1


def test_sixteen_drinks_earn_two_free_drinks():
    card = LoyaltyCard()

    for _ in range(16):
        card.buy_drink()

    assert card.rewards == 2


def test_stamps_start_again_after_a_free_drink():
    card = LoyaltyCard()

    for _ in range(9):
        card.buy_drink()

    assert card.stamps == 1


def test_a_round_of_drinks_that_passes_eight_stamps_earns_a_free_drink():
    card = LoyaltyCard(stamps=7)

    card.buy_drinks(3)

    assert (card.stamps, card.rewards) == (2, 1)
