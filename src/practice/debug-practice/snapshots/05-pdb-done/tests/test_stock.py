import pytest

from cafe.orders import parse_order
from cafe.stock import STARTING_STOCK, OutOfStock, to_reorder, use


def order(**items):
    return parse_order(
        {"number": 1, "placed_at": "2026-05-01T10:00:00+00:00", "lines": [{"item": i, "qty": q} for i, q in items.items()]}
    )


def test_use_takes_what_the_order_needs():
    left = use(STARTING_STOCK, order(Croissant=2, Espresso=1))
    assert left["croissants"] == 28
    assert left["coffee beans"] == 2982


def test_use_leaves_the_stock_it_was_given_alone():
    use(STARTING_STOCK, order(Croissant=1))
    assert STARTING_STOCK["croissants"] == 30


def test_out_of_stock():
    with pytest.raises(OutOfStock, match="needs 31 of croissants, but only 30 is left"):
        use(STARTING_STOCK, order(Croissant=31))


def test_reorder_what_is_running_low():
    stock = dict(STARTING_STOCK, croissants=2, milk=1500)
    assert to_reorder(stock) == ["milk", "croissants"]


def test_nothing_to_reorder_after_the_delivery():
    assert to_reorder(STARTING_STOCK) == []


def test_use_a_drink_made_from_two_ingredients():
    left = use(STARTING_STOCK, order(Latte=2))
    assert left["milk"] == 15500
    assert left["coffee beans"] == 2964
