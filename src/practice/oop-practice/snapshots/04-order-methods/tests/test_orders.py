from cafe.menu import find_item
from cafe.orders import Order


def test_a_new_order_is_empty():
    assert Order().total() == 0


def test_the_total_adds_up_every_line():
    order = Order()
    order.add(find_item("latte"), 2)
    order.add(find_item("scone"))
    assert order.total() == 890


def test_vat_is_a_sixth_of_the_price():
    order = Order.from_words(["latte=2", "scone"])
    assert order.vat() == 148


def test_gift_cards_have_no_vat():
    order = Order.from_words(["latte", "gift-card"])
    assert order.total() == 1320
    assert order.vat() == 53


def test_words_become_an_order():
    order = Order.from_words(["latte=2", "scone"])
    assert [(item.name, quantity) for item, quantity in order.lines] == [("latte", 2), ("scone", 1)]


def test_a_word_is_split_into_a_name_and_a_quantity():
    assert Order.parse_word("latte=2") == ("latte", 2)
    assert Order.parse_word("scone") == ("scone", 1)


def test_each_order_has_its_own_lines():
    first = Order.from_words(["latte"])
    second = Order()
    assert first.lines != second.lines
