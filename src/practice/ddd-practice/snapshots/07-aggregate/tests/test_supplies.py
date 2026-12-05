import pytest

from cafe.supplies import Quantity, Stockroom


def test_selling_a_latte_uses_milk_and_coffee():
    stockroom = Stockroom()

    stockroom.use({"latte": 2})

    assert (stockroom.stock["milk"], stockroom.stock["coffee"]) == (Quantity(5500, "ml"), Quantity(964, "g"))


def test_an_ingredient_below_its_reorder_level_raises_a_purchase_order():
    stockroom = Stockroom()

    stockroom.use({"croissant": 1})

    assert stockroom.purchase_orders == [{"ingredient": "croissant", "amount": Quantity(12, "pieces")}]


def test_quantities_of_different_units_dont_mix():
    with pytest.raises(ValueError, match="can't mix 250 ml and 18 g"):
        Quantity(250, "ml") - Quantity(18, "g")
