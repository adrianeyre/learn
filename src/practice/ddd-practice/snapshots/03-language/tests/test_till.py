from pytest import approx

from cafe.till import Till


def test_an_order_adds_up_its_menu_items():
    till = Till()

    total = till.place_order("C42", ["latte", "croissant"])

    assert total == approx(5.80)


def test_every_drink_earns_a_stamp():
    till = Till()

    till.place_order("C42", ["latte", "tea", "croissant"])

    assert till.stamps["C42"] == 2


def test_eight_stamps_earn_a_free_drink():
    till = Till()

    till.place_order("C42", ["tea"] * 8)

    assert (till.stamps["C42"], till.free_drinks["C42"]) == (0, 1)


def test_an_ingredient_below_its_reorder_level_raises_a_purchase_order():
    till = Till()

    till.place_order("C42", ["croissant"])

    assert till.purchase_orders == [{"ingredient": "croissant", "amount": 12}]
