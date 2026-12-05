from cafe.money import format_price


def test_shows_pence_as_pounds_and_pence():
    assert format_price(320) == "£3.20"


def test_pads_single_pence_with_a_zero():
    assert format_price(205) == "£2.05"
