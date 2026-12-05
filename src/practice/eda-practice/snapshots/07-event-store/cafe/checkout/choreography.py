"""Checkout by choreography: no one is in charge.

Each part subscribes to the event before it and publishes the next one, like dancers who each know their own steps.
To see the whole checkout, you have to read every part's subscriptions:

    CheckoutStarted  → payments takes the money      → PaymentTaken
    PaymentTaken     → stock reserves the food        → StockReserved, or StockUnavailable
    StockReserved    → kitchen makes the order         (done)
    StockUnavailable → payments refunds the money     → PaymentRefunded
    PaymentRefunded  → till cancels the order          (done)
"""

from cafe.bus import MessageBus
from cafe.checkout.messages import (
    CheckoutStarted,
    PaymentRefunded,
    PaymentTaken,
    StockReserved,
    StockUnavailable,
)
from cafe.checkout.stockroom import StockRoom
from cafe.menu import MENU, check, money
from cafe.payments import Payments
from cafe.store import EventStore


def publish(bus, name, event):
    print(f"{name}: published {event}")
    bus.publish(event)


def checkout(items, sold_out=()):
    check(items)
    bus, payments, stock = MessageBus(EventStore()), Payments(), StockRoom(sold_out)
    outcome = {}

    # payments: takes the money when a checkout starts, and gives it back if the stock has run out.
    def take_payment(event):
        payments.take(event.order_id, event.total)
        publish(bus, "payments", PaymentTaken(event.order_id, event.items))

    def refund(event):
        payments.refund(event.order_id)
        publish(bus, "payments", PaymentRefunded(event.order_id))

    # stock: reserves the food once the money is taken.
    def reserve(event):
        missing = stock.reserve(event.order_id, event.items)
        if missing:
            publish(bus, "stock", StockUnavailable(event.order_id, missing))
        else:
            publish(bus, "stock", StockReserved(event.order_id, event.items))

    # kitchen: makes the order once the food is reserved.
    def make(event):
        print(f"kitchen: making {', '.join(event.items)} for order {event.order_id}")
        outcome["result"] = "made"

    # till: cancels the order once the money is back.
    def cancel(event):
        print(f"till: order {event.order_id} cancelled and refunded")
        outcome["result"] = "cancelled"

    bus.subscribe(CheckoutStarted, "payments", take_payment)
    bus.subscribe(PaymentTaken, "stock", reserve)
    bus.subscribe(StockReserved, "kitchen", make)
    bus.subscribe(StockUnavailable, "payments", refund)
    bus.subscribe(PaymentRefunded, "till", cancel)

    total = sum(MENU[item] for item in items)
    print(f"till: checkout for order 1: {', '.join(items)} ({money(total)})")
    publish(bus, "till", CheckoutStarted(1, tuple(items), total))
    return outcome["result"]
