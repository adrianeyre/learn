from cafe.drinks import Tea
from cafe.kitchen import Kitchen
from cafe.orders import Order
from cafe.screens import Screen


def ready_order(kitchen):
    order = Order(7)
    order.add(Tea())
    kitchen.start(order)
    kitchen.finish(order)
    return order


def test_every_subscriber_hears_when_an_order_is_ready():
    counter = Screen("Counter screen")
    heard = []
    kitchen = Kitchen()
    kitchen.subscribe(counter.order_ready)
    kitchen.subscribe(heard.append)

    order = ready_order(kitchen)

    assert order.status == "ready"
    assert counter.lines == ["Counter screen: order 7 is ready"]
    assert heard == [7]


def test_a_kitchen_with_no_subscribers_still_finishes_orders():
    assert ready_order(Kitchen()).status == "ready"


def test_an_unsubscribed_listener_hears_nothing():
    heard = []
    kitchen = Kitchen()
    kitchen.subscribe(heard.append)
    kitchen.unsubscribe(heard.append)

    ready_order(kitchen)

    assert heard == []
