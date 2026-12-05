import pytest

from cafe.menu import MENU
from cafe.orders import parse_order
from cafe.stock import RECIPES, REORDER_AT, STARTING_STOCK, OutOfStock, to_reorder, use


def order(**items):
    return parse_order(
        {"number": 1, "placed_at": "2026-05-01T10:00:00+00:00", "lines": [{"item": i, "qty": q} for i, q in items.items()]}
    )


def test_use_takes_what_the_order_needs():
    left = use(STARTING_STOCK, order(Croissant=2, Espresso=1))
    assert left["croissants"] == 38
    assert left["coffee beans"] == 2982


def test_use_leaves_the_stock_it_was_given_alone():
    use(STARTING_STOCK, order(Croissant=1))
    assert STARTING_STOCK["croissants"] == 40


def test_out_of_stock():
    with pytest.raises(OutOfStock, match="needs 41 of croissants, but only 40 is left"):
        use(STARTING_STOCK, order(Croissant=41))


def test_reorder_what_is_running_low():
    stock = dict(STARTING_STOCK, croissants=2, milk=1500)
    assert to_reorder(stock) == ["milk", "croissants"]


def test_nothing_to_reorder_after_the_delivery():
    assert to_reorder(STARTING_STOCK) == []


def test_every_menu_item_has_a_recipe():
    assert sorted(RECIPES) == sorted(MENU)


def test_every_ingredient_has_a_reorder_level():
    assert sorted(STARTING_STOCK) == sorted(REORDER_AT)


def test_reorder_after_a_busy_day():
    left = STARTING_STOCK
    for _ in range(35):
        left = use(left, order(Croissant=1, Espresso=1))
    assert to_reorder(left) == ["croissants"]
