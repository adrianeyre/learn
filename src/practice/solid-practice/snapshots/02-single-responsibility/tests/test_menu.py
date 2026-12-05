import pytest

from cafe.menu import Menu


def test_the_menu_knows_each_price():
    assert Menu().find("latte").price == 320


def test_an_item_not_on_the_menu_is_refused():
    with pytest.raises(ValueError, match="cake is not on the menu"):
        Menu().find("cake")
