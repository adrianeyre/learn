from cafe.ordering import Money, Till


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


def test_the_same_menu_item_twice_is_one_line():
    order = Till().place_order("C42", ["latte", "latte"])

    assert [str(line) for line in order.lines] == ["2 × Latte"]
