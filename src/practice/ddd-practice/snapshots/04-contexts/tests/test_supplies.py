from pytest import approx

from cafe.supplies import Stockroom


def test_selling_a_latte_uses_milk_and_coffee():
    stockroom = Stockroom()

    stockroom.use(["latte"])

    assert (stockroom.stock["milk"], stockroom.stock["coffee"]) == (approx(5.75), approx(0.982))


def test_an_ingredient_below_its_reorder_level_raises_a_purchase_order():
    stockroom = Stockroom()

    stockroom.use(["croissant"])

    assert stockroom.purchase_orders == [{"ingredient": "croissant", "amount": 12}]
