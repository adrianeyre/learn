from cafe.bus import MessageBus
from cafe.deadletters import DeadLetters
from cafe.kitchen import Kitchen
from cafe.loyalty import Loyalty
from cafe.screen import Screen
from cafe.stock import Stock
from cafe.store import EventStore
from cafe.till import Till


def build_cafe(store_path=None, deliver="in-order", dead_letters_path=None):
    """Makes every part of the café and connects each one to the bus. Without paths, everything is kept in memory."""
    bus = MessageBus(EventStore(store_path), deliver, DeadLetters(dead_letters_path))
    till = Till(bus)
    kitchen = Kitchen(bus)
    screen = Screen(bus)
    stock = Stock(bus)
    loyalty = Loyalty(bus)
    return {"bus": bus, "till": till, "screen": screen, "kitchen": kitchen, "stock": stock, "loyalty": loyalty}
