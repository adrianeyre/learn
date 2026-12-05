from cafe.bus import MessageBus
from cafe.kitchen import Kitchen
from cafe.loyalty import Loyalty
from cafe.screen import Screen
from cafe.stock import Stock
from cafe.till import Till


def build_cafe():
    """Makes every part of the café and connects each one to the bus."""
    bus = MessageBus()
    till = Till(bus)
    kitchen = Kitchen(bus, till.find_order)
    screen = Screen(bus)
    stock = Stock(bus, till.find_order)
    loyalty = Loyalty(bus, till.find_order)
    return {"bus": bus, "till": till, "screen": screen, "kitchen": kitchen, "stock": stock, "loyalty": loyalty}
