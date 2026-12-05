from cafe.drinks import Drink
from cafe.kitchen import Kitchen
from cafe.orders import Order
from cafe.screens import Screen


def test_both_screens_show_a_ready_order():
    counter, window = Screen("Counter screen"), Screen("Window screen")
    kitchen = Kitchen(counter, window)
    order = Order(7)
    order.add(Drink("tea"))

    kitchen.start(order)
    kitchen.finish(order)

    assert order.status == "ready"
    assert counter.lines == ["Counter screen: order 7 is ready"]
    assert window.lines == ["Window screen: order 7 is ready"]
