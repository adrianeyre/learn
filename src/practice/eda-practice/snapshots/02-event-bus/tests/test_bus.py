from dataclasses import dataclass

from cafe.bus import EventBus


@dataclass(frozen=True)
class Rang:
    times: int


def test_every_subscriber_gets_the_event():
    bus, heard = EventBus(), []
    bus.subscribe(Rang, "one", lambda e: heard.append(("one", e.times)))
    bus.subscribe(Rang, "two", lambda e: heard.append(("two", e.times)))
    bus.publish(Rang(3))
    assert heard == [("one", 3), ("two", 3)]


def test_an_event_nobody_subscribed_to_is_fine():
    EventBus().publish(Rang(1))
