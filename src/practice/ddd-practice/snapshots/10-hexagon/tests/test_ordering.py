from cafe.adapters.memory import InMemoryOrderRepository
from cafe.ordering import Money, Till
from cafe.shared import EventBus


def make_till():
    return Till(InMemoryOrderRepository(), EventBus())


def test_an_order_adds_up_to_the_penny():
    order = make_till().place_order("C42", ["latte", "croissant"])

    assert order.total == Money(580)


def test_an_order_counts_its_drinks():
    order = make_till().place_order("C42", ["latte", "tea", "croissant"])

    assert order.drinks == 2


def test_orders_are_numbered_in_turn():
    till = make_till()

    first = till.place_order("C42", ["tea"])
    second = till.place_order("C7", ["tea"])

    assert (first.number, second.number) == (1, 2)


def test_the_same_menu_item_twice_is_one_line():
    order = make_till().place_order("C42", ["latte", "latte"])

    assert [str(line) for line in order.lines] == ["2 × Latte"]


def test_a_placed_order_is_kept_in_the_repository():
    orders = InMemoryOrderRepository()

    Till(orders, EventBus()).place_order("C42", ["latte"])

    assert [str(line) for line in orders.get(1).lines] == ["1 × Latte"]
