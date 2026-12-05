import pytest

from cafe.till import Till


def test_ring_up_an_order():
    till = Till()
    till.add("Latte")
    till.add("Croissant")
    assert till.total() == 580


def test_undo_takes_off_the_last_item_first():
    till = Till()
    for name in ("Latte", "Croissant", "Brownie"):
        till.add(name)
    assert till.undo().name == "Brownie"
    assert till.undo().name == "Croissant"
    assert [item.name for item in till.items] == ["Latte"]


def test_undo_with_nothing_rung_up_does_nothing():
    assert Till().undo() is None


def test_only_menu_items_can_be_rung_up():
    with pytest.raises(ValueError):
        Till().add("Pumpkin Spice Latte")
