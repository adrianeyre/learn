import pytest

from cafe.menu import find, format_price


def test_find_an_item():
    assert find("Latte").price == 330
    assert find("Croissant").section == "pastry"


def test_find_something_not_on_the_menu():
    with pytest.raises(KeyError):
        find("Babyccino")


def test_format_price():
    assert format_price(330) == "£3.30"
    assert format_price(1205) == "£12.05"
    assert format_price(0) == "£0.00"
    assert format_price(-50) == "-£0.50"
