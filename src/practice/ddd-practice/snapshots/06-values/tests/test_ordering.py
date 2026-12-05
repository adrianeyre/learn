from cafe.ordering import Money, Order, Till


def test_an_order_adds_up_to_the_penny():
    order = Till().place_order("C42", ["latte", "croissant"])

    assert order.total == Money(580)


def test_an_order_counts_its_drinks():
    order = Till().place_order("C42", ["latte", "tea", "croissant"])

    assert order.drinks == 2


def test_orders_are_numbered_in_turn():
    till = Till()

    first = till.place_order("C42", ["tea"])
    second = till.place_order("C7", ["tea"])

    assert (first.number, second.number) == (1, 2)


def test_two_orders_with_the_same_contents_are_different_orders():
    assert Order(1, "C42", ["tea"]) != Order(2, "C42", ["tea"])


def test_an_order_is_the_same_order_after_it_changes():
    order = Order(1, "C42", ["tea"])
    later = Order(1, "C42", ["tea", "latte"])

    assert order == later
