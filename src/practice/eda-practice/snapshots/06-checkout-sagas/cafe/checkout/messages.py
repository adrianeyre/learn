"""The messages the checkout uses."""

from dataclasses import dataclass

from cafe.messages import Command, Event


# ---- Events, for choreography -----------------------------------------------------------------
@dataclass(frozen=True)
class CheckoutStarted(Event):
    order_id: int
    items: tuple
    total: int


@dataclass(frozen=True)
class PaymentTaken(Event):
    order_id: int
    items: tuple


@dataclass(frozen=True)
class StockReserved(Event):
    order_id: int
    items: tuple


@dataclass(frozen=True)
class StockUnavailable(Event):
    order_id: int
    item: str


@dataclass(frozen=True)
class PaymentRefunded(Event):
    order_id: int


# ---- Commands, for orchestration --------------------------------------------------------------
@dataclass(frozen=True)
class TakePayment(Command):
    order_id: int
    amount: int


@dataclass(frozen=True)
class ReserveStock(Command):
    order_id: int
    items: tuple


@dataclass(frozen=True)
class MakeOrder(Command):
    order_id: int
    items: tuple


@dataclass(frozen=True)
class RefundPayment(Command):
    order_id: int
