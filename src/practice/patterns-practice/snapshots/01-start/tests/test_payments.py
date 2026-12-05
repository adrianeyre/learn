from cafe.payments import HouseCardReader


def test_the_house_reader_approves_up_to_100_pounds():
    assert HouseCardReader().charge(10000) is True


def test_the_house_reader_declines_over_100_pounds():
    assert HouseCardReader().charge(10001) is False
