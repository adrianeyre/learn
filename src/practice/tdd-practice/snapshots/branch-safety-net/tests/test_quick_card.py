from loyalty.quick_card import free_drinks


def test_no_stamps_earn_no_free_drinks():
    assert free_drinks(0) == 0


def test_seven_stamps_are_not_enough():
    assert free_drinks(7) == 0


def test_eight_stamps_earn_a_free_drink():
    assert free_drinks(8) == 1


def test_sixteen_stamps_earn_two_free_drinks():
    assert free_drinks(16) == 2
