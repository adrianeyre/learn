import pytest

from cafe.drinks import Drink
from cafe.orders import Order, OrderError


def order_of(*drinks):
    order = Order(1)
    for drink in drinks:
        order.add(drink)
    return order


def test_no_discount_charges_the_subtotal():
    assert order_of(Drink("latte"), Drink("espresso")).total() == 540


def test_happy_hour_takes_20_percent_off():
    order = order_of(Drink("latte"), Drink("espresso"))
    order.discount = "happy-hour"
    assert order.total() == 432


def test_loyalty_takes_a_pound_off():
    order = order_of(Drink("latte"), Drink("espresso"))
    order.discount = "loyalty"
    assert order.total() == 440


def test_staff_pay_half_price():
    order = order_of(Drink("latte"), Drink("espresso"))
    order.discount = "staff"
    assert order.total() == 270


def test_a_new_order_is_placed():
    order = Order(1)
    assert order.status == "placed"
    assert order.buttons() == ["start brewing", "cancel"]


def test_an_order_goes_from_placed_to_collected():
    order = order_of(Drink("tea"))
    order.start_brewing()
    assert order.buttons() == ["mark ready", "cancel"]
    order.mark_ready()
    assert order.buttons() == ["collect"]
    order.collect()
    assert order.status == "collected"
    assert order.buttons() == []


def test_an_order_can_be_cancelled_while_brewing():
    order = order_of(Drink("tea"))
    order.start_brewing()
    order.cancel()
    assert order.status == "cancelled"


def test_a_ready_order_cannot_be_cancelled():
    order = order_of(Drink("tea"))
    order.start_brewing()
    order.mark_ready()
    with pytest.raises(OrderError, match="can't cancel an order that is ready"):
        order.cancel()


def test_drinks_cannot_be_added_once_brewing():
    order = order_of(Drink("tea"))
    order.start_brewing()
    with pytest.raises(OrderError, match="can't add drinks to an order that is brewing"):
        order.add(Drink("latte"))


def test_an_order_cannot_be_collected_before_it_is_ready():
    with pytest.raises(OrderError, match="can't collect an order that is placed"):
        order_of(Drink("tea")).collect()
