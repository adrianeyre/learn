"""Every message the café's parts send each other.

A command asks one part to do something, so it is named as an order: PlaceOrder. Exactly one part handles it.
An event says something has already happened, so it is named in the past tense: OrderPlaced. Any number of
parts can subscribe to it, including none.
"""

from dataclasses import dataclass


class Message:
    """Anything sent through the bus."""


class Command(Message):
    """Please do this. Exactly one handler; it may say no."""


class Event(Message):
    """This happened. Any number of subscribers; it can't be refused, because it's already true.

    Every event has a version. When an event's shape changes in a way old readers can't cope with, its version goes
    up and an upcaster (cafe/upcasters.py) turns stored events of the old version into the new one.
    """

    version = 1


# ---- Commands ---------------------------------------------------------------------------------


@dataclass(frozen=True)
class PlaceOrder(Command):
    items: tuple
    customer: str | None = None


@dataclass(frozen=True)
class RestockItem(Command):
    thing: str
    amount: int


@dataclass(frozen=True)
class GiveGoodwillPoints(Command):
    customer: str
    points: int
    reason: str


@dataclass(frozen=True)
class RefundOrder(Command):
    order_id: int


# ---- Events -----------------------------------------------------------------------------------


@dataclass(frozen=True)
class OrderPlaced(Event):
    """Carries everything a subscriber needs, so none of them has to ask the till.

    Version 2: items became (item, price) pairs. In version 1 they were just item names.
    """

    version = 2

    order_id: int
    customer: str | None
    items: tuple  # (item, price) pairs, such as ("latte", 320)
    total: int


@dataclass(frozen=True)
class OrderReady(Event):
    order_id: int


@dataclass(frozen=True)
class GoodwillPointsGiven(Event):
    """Points given to say sorry. A correction is a new event: old events are never changed."""

    customer: str
    points: int
    reason: str


@dataclass(frozen=True)
class ItemRestocked(Event):
    thing: str
    left: int
