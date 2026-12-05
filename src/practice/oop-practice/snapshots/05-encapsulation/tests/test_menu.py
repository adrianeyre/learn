import pytest

from cafe.menu import MenuItem, find_item


def test_finds_an_item_by_name():
    latte = find_item("latte")
    assert (latte.name, latte.kind, latte.price) == ("latte", "drink", 320)


def test_every_item_is_its_own_object():
    assert find_item("latte") is not find_item("tea")
    assert find_item("latte") is find_item("latte")


def test_an_unknown_item_is_an_error():
    with pytest.raises(KeyError):
        find_item("mocha")


def test_a_price_cannot_be_negative():
    with pytest.raises(ValueError, match="a price can't be negative: -50"):
        MenuItem("latte", "drink", -50)


def test_a_price_cannot_be_changed_to_a_negative_one():
    scone = MenuItem("scone", "food", 250)
    with pytest.raises(ValueError):
        scone.price = -50
    assert scone.price == 250
