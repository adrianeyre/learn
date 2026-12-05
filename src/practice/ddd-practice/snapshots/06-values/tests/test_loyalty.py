from cafe.loyalty import LoyaltyCard, LoyaltyScheme


def test_every_drink_earns_a_stamp():
    loyalty = LoyaltyScheme()

    loyalty.add_stamps("C42", drinks=2)

    assert loyalty.card("C42").stamps == 2


def test_eight_stamps_earn_a_free_drink():
    loyalty = LoyaltyScheme()

    loyalty.add_stamps("C42", drinks=8)

    card = loyalty.card("C42")
    assert (card.stamps, card.free_drinks) == (0, 1)


def test_a_card_is_known_by_its_number():
    assert LoyaltyCard("C42", stamps=3) == LoyaltyCard("C42", stamps=5)
    assert LoyaltyCard("C42", stamps=3) != LoyaltyCard("C7", stamps=3)
