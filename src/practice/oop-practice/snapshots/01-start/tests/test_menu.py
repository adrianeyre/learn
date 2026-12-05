import pytest

from cafe.menu import find_item


def test_finds_an_item_by_name():
    assert find_item("latte") == {"name": "latte", "kind": "drink", "price": 320}


def test_an_unknown_item_is_an_error():
    with pytest.raises(KeyError):
        find_item("mocha")
