from cafe.discounts import HappyHour, Loyalty, NoDiscount, Staff, Student
from cafe.drinks import Drink
from cafe.orders import Order


def test_no_discount_charges_the_subtotal():
    assert NoDiscount().apply(540) == 540


def test_happy_hour_takes_20_percent_off():
    assert HappyHour().apply(540) == 432


def test_loyalty_takes_a_pound_off():
    assert Loyalty().apply(540) == 440


def test_loyalty_never_goes_below_nothing():
    assert Loyalty().apply(80) == 0


def test_staff_pay_half_price():
    assert Staff().apply(540) == 270


def test_an_order_uses_whichever_discount_it_is_given():
    order = Order(1)
    order.add(Drink("latte"))
    order.add(Drink("espresso"))
    assert order.total() == 540
    order.discount = HappyHour()
    assert order.total() == 432


def test_students_get_10_percent_off():
    assert Student().apply(540) == 486
