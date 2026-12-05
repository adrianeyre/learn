"""Checkout by orchestration: one CheckoutSaga is in charge.

The saga sends each part a command, waits for the answer, and decides what happens next, like a conductor. The whole
checkout, including what to undo when a step fails, is in one place: CheckoutSaga.run, below.
"""

from cafe.bus import MessageBus
from cafe.checkout.messages import MakeOrder, RefundPayment, ReserveStock, TakePayment
from cafe.checkout.stockroom import StockRoom
from cafe.menu import MENU, check, money
from cafe.payments import Payments
from cafe.store import EventStore


class CheckoutSaga:
    def __init__(self, bus):
        self.bus = bus

    def run(self, order_id, items, total):
        print(f"saga: step 1 of 3, take payment for order {order_id}")
        self.bus.send(TakePayment(order_id, total))
        print("saga: step 2 of 3, reserve the stock")
        missing = self.bus.send(ReserveStock(order_id, items))
        if missing:
            print(f"saga: {missing} is sold out, so undo step 1")
            self.bus.send(RefundPayment(order_id))
            print(f"saga: order {order_id} cancelled and refunded")
            return "cancelled"
        print("saga: step 3 of 3, make the order")
        self.bus.send(MakeOrder(order_id, items))
        return "made"


def checkout(items, sold_out=()):
    check(items)
    bus, payments, stock = MessageBus(EventStore()), Payments(), StockRoom(sold_out)

    # Each part only handles commands. None of them knows what comes before or after it.
    bus.handle(TakePayment, "payments", lambda c: payments.take(c.order_id, c.amount))
    bus.handle(RefundPayment, "payments", lambda c: payments.refund(c.order_id))
    bus.handle(ReserveStock, "stock", lambda c: stock.reserve(c.order_id, c.items))
    bus.handle(MakeOrder, "kitchen", lambda c: print(f"kitchen: making {', '.join(c.items)} for order {c.order_id}"))

    total = sum(MENU[item] for item in items)
    print(f"till: checkout for order 1: {', '.join(items)} ({money(total)})")
    return CheckoutSaga(bus).run(1, tuple(items), total)
