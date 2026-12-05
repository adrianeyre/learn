from cafe.loyalty import LoyaltyScheme


def test_every_drink_earns_a_stamp():
    loyalty = LoyaltyScheme()

    loyalty.add_stamps("C42", drinks=2)

    assert loyalty.stamps["C42"] == 2


def test_eight_stamps_earn_a_free_drink():
    loyalty = LoyaltyScheme()

    loyalty.add_stamps("C42", drinks=8)

    assert (loyalty.stamps["C42"], loyalty.free_drinks["C42"]) == (0, 1)
