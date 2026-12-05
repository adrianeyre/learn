from pytest import approx

from cafe.ordering import Till


def test_an_order_adds_up_its_menu_items():
    order = Till().place_order("C42", ["latte", "croissant"])

    assert order["total"] == approx(5.80)


def test_an_order_counts_its_drinks():
    order = Till().place_order("C42", ["latte", "tea", "croissant"])

    assert order["drinks"] == 2


def test_orders_are_numbered_in_turn():
    till = Till()

    first = till.place_order("C42", ["tea"])
    second = till.place_order("C7", ["tea"])

    assert (first["number"], second["number"]) == (1, 2)
