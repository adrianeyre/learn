import pytest

from cafe.handmade.dynamic_array import DynamicArray


def test_append_and_read_back_by_index():
    orders = DynamicArray()
    for number in (101, 102, 103):
        orders.append(number)
    assert len(orders) == 3
    assert [orders[0], orders[1], orders[2]] == [101, 102, 103]


def test_it_doubles_its_capacity_when_full():
    orders = DynamicArray()
    capacities = []
    for number in range(9):
        orders.append(number)
        capacities.append(orders.capacity)
    assert capacities == [1, 2, 4, 4, 8, 8, 8, 8, 16]


def test_appending_copies_each_item_about_once_on_average():
    orders = DynamicArray()
    for number in range(1024):
        orders.append(number)
    assert orders.copies == 1023  # 1 + 2 + 4 + ... + 512: fewer copies than items


def test_inserting_at_the_front_shuffles_every_item_along():
    orders = DynamicArray()
    for number in range(1000):
        orders.append(number)
    before = orders.copies
    orders.insert(0, "rush")
    assert orders[0] == "rush" and orders[1] == 0 and len(orders) == 1001
    assert orders.copies - before >= 1000


def test_pop_takes_from_the_end():
    orders = DynamicArray()
    orders.append("first")
    orders.append("second")
    assert orders.pop() == "second"
    assert len(orders) == 1


def test_out_of_range():
    orders = DynamicArray()
    with pytest.raises(IndexError):
        orders[0]
    with pytest.raises(IndexError):
        orders.pop()
