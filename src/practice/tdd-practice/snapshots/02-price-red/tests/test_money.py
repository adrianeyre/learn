from loyalty.money import format_price


def test_shows_pence_as_pounds_and_pence():
    assert format_price(320) == "£3.20"
