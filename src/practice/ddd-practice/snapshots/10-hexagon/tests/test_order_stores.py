"""Every adapter that plugs into the OrderRepository port behaves the same way."""

import pytest

from cafe.adapters.json_file import JsonFileOrderRepository
from cafe.adapters.memory import InMemoryOrderRepository
from cafe.ordering import MENU, Money, Order, OrderNotFound


@pytest.fixture(params=["memory", "json"])
def orders(request, tmp_path):
    if request.param == "json":
        return JsonFileOrderRepository(tmp_path / "orders.json")
    return InMemoryOrderRepository()


def placed_order(number):
    order = Order(number, "C42")
    order.add("latte", MENU["latte"], quantity=2)
    order.place()
    return order


def test_an_order_added_can_be_got_back_by_its_number(orders):
    orders.add(placed_order(1))

    order = orders.get(1)

    assert (order.customer, [str(line) for line in order.lines], order.total) == ("C42", ["2 × Latte"], Money(640))


def test_numbers_follow_on_from_the_orders_already_kept(orders):
    orders.add(placed_order(1))

    assert orders.next_number() == 2


def test_getting_an_order_that_isnt_there_says_so(orders):
    with pytest.raises(OrderNotFound, match="there's no Order 7"):
        orders.get(7)


def test_the_json_file_keeps_orders_between_runs(tmp_path):
    JsonFileOrderRepository(tmp_path / "orders.json").add(placed_order(1))

    reopened = JsonFileOrderRepository(tmp_path / "orders.json")

    assert (reopened.get(1).total, reopened.next_number()) == (Money(640), 2)
