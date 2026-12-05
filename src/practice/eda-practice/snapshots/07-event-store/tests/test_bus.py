from dataclasses import dataclass

import pytest

from cafe.bus import MessageBus, NoHandler
from cafe.messages import Command, Event
from cafe.store import EventStore


@dataclass(frozen=True)
class RingBell(Command):
    times: int


@dataclass(frozen=True)
class BellRang(Event):
    times: int


def test_every_subscriber_gets_an_event():
    bus, heard = MessageBus(EventStore()), []
    bus.subscribe(BellRang, "one", lambda e: heard.append(("one", e.times)))
    bus.subscribe(BellRang, "two", lambda e: heard.append(("two", e.times)))
    bus.publish(BellRang(3))
    assert heard == [("one", 3), ("two", 3)]


def test_an_event_nobody_subscribed_to_is_fine():
    MessageBus(EventStore()).publish(BellRang(1))


def test_a_command_goes_to_its_one_handler():
    bus = MessageBus(EventStore())
    bus.handle(RingBell, "bell", lambda c: c.times * 2)
    assert bus.send(RingBell(2)) == 4


def test_a_command_nobody_handles_fails():
    with pytest.raises(NoHandler, match="nobody handles RingBell"):
        MessageBus(EventStore()).send(RingBell(1))


def test_a_command_cannot_have_two_handlers():
    bus = MessageBus(EventStore())
    bus.handle(RingBell, "bell", print)
    with pytest.raises(ValueError, match="already has a handler: bell"):
        bus.handle(RingBell, "gong", print)


def test_an_event_published_while_handling_another_waits_its_turn():
    bus, heard = MessageBus(EventStore()), []

    def first(event):
        heard.append("first")
        bus.publish(BellRang(0))

    bus.subscribe(BellRang, "first", lambda e: first(e) if e.times else heard.append("again"))
    bus.subscribe(BellRang, "second", lambda e: heard.append("second") if e.times else None)
    bus.publish(BellRang(1))
    assert heard == ["first", "second", "again"]
