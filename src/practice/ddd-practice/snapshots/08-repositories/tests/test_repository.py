import pytest

from cafe.ordering import MENU, InMemoryOrderRepository, Order, OrderNotFound


def test_an_order_added_can_be_got_back_by_its_number():
    orders = InMemoryOrderRepository()
    order = Order(orders.next_number(), "C42")
    order.add("tea", MENU["tea"])

    orders.add(order)

    assert orders.get(1) is order


def test_numbers_follow_on_from_the_orders_already_kept():
    orders = InMemoryOrderRepository()
    orders.add(Order(1, "C42"))

    assert orders.next_number() == 2


def test_getting_an_order_that_isnt_there_says_so():
    with pytest.raises(OrderNotFound, match="there's no Order 7"):
        InMemoryOrderRepository().get(7)
