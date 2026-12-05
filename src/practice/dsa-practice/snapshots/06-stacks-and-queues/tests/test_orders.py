import pytest

from cafe.orders import Order, OrderQueue, RushQueue, repeat_customers


def order(number, customer="C00001", rush=False):
    return Order(number, customer, ("Latte",), rush)


def test_orders_leave_the_queue_in_the_order_they_joined():
    queue = OrderQueue()
    for number in (1, 2, 3):
        queue.add(order(number))
    assert [queue.next_order().number for _ in range(3)] == [1, 2, 3]
    assert len(queue) == 0


def test_an_empty_queue_has_no_next_order():
    with pytest.raises(IndexError):
        OrderQueue().next_order()


def test_rush_orders_go_first_and_the_rest_wait_their_turn():
    queue = RushQueue()
    for o in [order(1), order(2, rush=True), order(3), order(4, rush=True), order(5)]:
        queue.add(o)
    assert len(queue) == 5
    assert [queue.next_order().number for _ in range(5)] == [2, 4, 1, 3, 5]


def test_an_empty_rush_queue_has_no_next_order():
    with pytest.raises(IndexError):
        RushQueue().next_order()


def test_repeat_customers_in_the_order_they_first_came_in():
    orders = [order(1, "Sam"), order(2, "Priya"), order(3, "Alex"), order(4, "Priya"), order(5, "Sam"), order(6, "Sam")]
    assert repeat_customers(orders) == ["Sam", "Priya"]


def test_no_repeat_customers():
    assert repeat_customers([order(1, "Sam"), order(2, "Priya")]) == []
    assert repeat_customers([]) == []
