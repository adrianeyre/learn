from cafe.discounts import happy_hour, loyalty, name_of, no_discount, staff
from cafe.drinks import Espresso, Latte
from cafe.orders import Order


def test_no_discount_charges_the_subtotal():
    assert no_discount(540) == 540


def test_happy_hour_takes_20_percent_off():
    assert happy_hour(540) == 432


def test_loyalty_takes_a_pound_off():
    assert loyalty(540) == 440


def test_loyalty_never_goes_below_nothing():
    assert loyalty(80) == 0


def test_staff_pay_half_price():
    assert staff(540) == 270


def test_an_order_uses_whichever_discount_it_is_given():
    order = Order(1)
    order.add(Latte())
    order.add(Espresso())
    assert order.total() == 540
    order.discount = happy_hour
    assert order.total() == 432


def test_any_function_with_the_right_shape_is_a_discount():
    order = Order(1)
    order.add(Latte())
    order.discount = lambda subtotal: subtotal - 20
    assert order.total() == 300


def test_a_discount_name_comes_from_its_function_name():
    assert name_of(happy_hour) == "happy hour"
