import pytest

from cafe.menu import find_item


def test_finds_an_item_by_name():
    latte = find_item("latte")
    assert (latte.name, latte.kind, latte.price) == ("latte", "drink", 320)


def test_every_item_is_its_own_object():
    assert find_item("latte") is not find_item("tea")
    assert find_item("latte") is find_item("latte")


def test_an_unknown_item_is_an_error():
    with pytest.raises(KeyError):
        find_item("mocha")
