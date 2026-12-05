from cafe.alerts import TextAlert
from cafe.drinks import Drink
from cafe.kitchen import Kitchen
from cafe.orders import Order


def test_a_text_alert_hears_about_a_ready_order():
    alert = TextAlert("07700 900123")
    kitchen = Kitchen()
    kitchen.subscribe(alert)
    order = Order(7)
    order.add(Drink("tea"))

    kitchen.start(order)
    kitchen.finish(order)

    assert alert.sent == ["Text to 07700 900123: your order 7 is ready"]
