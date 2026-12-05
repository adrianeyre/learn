from cafe.menu import find_item
from cafe.orders import add_item, new_order, order_total, parse_words, vat_included


def test_a_new_order_is_empty():
    assert order_total(new_order()) == 0


def test_the_total_adds_up_every_line():
    order = new_order()
    add_item(order, find_item("latte"), 2)
    add_item(order, find_item("scone"))
    assert order_total(order) == 890


def test_vat_is_a_sixth_of_the_price():
    order = parse_words(["latte=2", "scone"])
    assert vat_included(order) == 148


def test_gift_cards_have_no_vat():
    order = parse_words(["latte", "gift-card"])
    assert order_total(order) == 1320
    assert vat_included(order) == 53


def test_words_become_an_order():
    order = parse_words(["latte=2", "scone"])
    assert [(line["item"]["name"], line["quantity"]) for line in order["lines"]] == [("latte", 2), ("scone", 1)]
