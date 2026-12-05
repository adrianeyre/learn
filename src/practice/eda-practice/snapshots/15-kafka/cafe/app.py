from cafe.bus import MessageBus
from cafe.deadletters import DeadLetters
from cafe.kitchen import Kitchen
from cafe.loyalty import Loyalty
from cafe.screen import Screen
from cafe.stock import Stock
from cafe.store import EventStore
from cafe.till import Till


def build_cafe(store_path=None, deliver="in-order", dead_letters_path=None, bus=None):
    """Makes every part of the café and connects each one to the bus. Without paths, everything is kept in memory.

    Without a bus, it uses the in-process MessageBus. Any bus with the same subscribe, publish, handle and send
    will do, such as KafkaBus: the parts of the café never know which one they're using.
    """
    bus = bus or MessageBus(EventStore(store_path), deliver, DeadLetters(dead_letters_path))
    till = Till(bus)
    kitchen = Kitchen(bus)
    screen = Screen(bus)
    stock = Stock(bus)
    loyalty = Loyalty(bus)
    return {"bus": bus, "till": till, "screen": screen, "kitchen": kitchen, "stock": stock, "loyalty": loyalty}
