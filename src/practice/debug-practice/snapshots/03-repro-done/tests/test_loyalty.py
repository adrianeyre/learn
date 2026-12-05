from cafe.loyalty import LoyaltyClub, points_for


def test_one_point_for_every_whole_pound():
    assert points_for(1000) == 10
    assert points_for(1250) == 12
    assert points_for(0) == 0


def test_points_add_up_on_a_card():
    club = LoyaltyClub()
    club.add("LC-0042", 8)
    club.add("LC-0042", 5)
    assert club.balance("LC-0042") == 13


def test_a_new_card_has_no_points():
    assert LoyaltyClub().balance("LC-0099") == 0


def test_a_card_typed_in_by_hand_counts_the_same():
    club = LoyaltyClub()
    club.add("lc-0042", 4)
    assert club.balance("LC-0042") == 4
