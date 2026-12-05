"""The Order aggregate's rules (invariants)."""

import pytest

from cafe.ordering import MENU, Money, Order, OrderError

LATTE = MENU["latte"]
CROISSANT = MENU["croissant"]


def test_the_total_is_always_the_sum_of_the_lines():
    order = Order(1, "C42")
    order.add("latte", LATTE, quantity=2)
    order.add("croissant", CROISSANT)

    order.remove("croissant")

    assert order.total == Money(640)


def test_adding_a_menu_item_again_raises_its_quantity():
    order = Order(1, "C42")
    order.add("latte", LATTE)

    order.add("latte", LATTE, quantity=2)

    assert [line.quantity for line in order.lines] == [3]


def test_a_line_has_at_least_one_of_a_menu_item():
    with pytest.raises(OrderError, match="1 to 20 of a Menu Item, not 0"):
        Order(1, "C42").add("latte", LATTE, quantity=0)


def test_a_line_has_at_most_twenty_of_a_menu_item():
    order = Order(1, "C42")
    order.add("latte", LATTE, quantity=20)

    with pytest.raises(OrderError, match="not 21"):
        order.add("latte", LATTE)


def test_an_empty_order_cant_be_placed():
    with pytest.raises(OrderError, match="Order 1 is empty"):
        Order(1, "C42").place()


def test_a_placed_order_cant_be_changed():
    order = Order(1, "C42")
    order.add("latte", LATTE)
    order.place()

    with pytest.raises(OrderError, match="Order 1 has been placed, so it can't be changed"):
        order.add("croissant", CROISSANT)


def test_lines_cant_be_changed_from_outside():
    order = Order(1, "C42")
    order.add("latte", LATTE)

    with pytest.raises(AttributeError):
        order.lines.append("croissant")
