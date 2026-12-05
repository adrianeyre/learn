from cafe.drinks import Drink
from cafe.kitchen import Kitchen
from cafe.orders import Order
from cafe.screens import Screen


def ready_order(kitchen):
    order = Order(7)
    order.add(Drink("tea"))
    kitchen.start(order)
    kitchen.finish(order)
    return order


def test_every_subscriber_hears_when_an_order_is_ready():
    counter, window = Screen("Counter screen"), Screen("Window screen")
    kitchen = Kitchen()
    kitchen.subscribe(counter)
    kitchen.subscribe(window)

    order = ready_order(kitchen)

    assert order.status == "ready"
    assert counter.lines == ["Counter screen: order 7 is ready"]
    assert window.lines == ["Window screen: order 7 is ready"]


def test_a_kitchen_with_no_subscribers_still_finishes_orders():
    assert ready_order(Kitchen()).status == "ready"


def test_an_unsubscribed_screen_hears_nothing():
    counter = Screen("Counter screen")
    kitchen = Kitchen()
    kitchen.subscribe(counter)
    kitchen.unsubscribe(counter)

    ready_order(kitchen)

    assert counter.lines == []
