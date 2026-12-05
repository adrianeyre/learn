from cafe.inbox import Inbox
from cafe.messages import OrderPlaced, OrderReady


class Kitchen:
    """Makes what was ordered."""

    def __init__(self, bus):
        self.bus = bus
        self.down = False
        self.inbox = Inbox("kitchen")
        self.made = []
        self.queue = None  # in a rush, drinks go on a work queue for the baristas
        bus.subscribe(OrderPlaced, "kitchen", self.on_order_placed)

    def on_order_placed(self, event):
        if self.down:
            raise RuntimeError("kitchen is down")
        if not self.inbox.first_time(event):
            return
        names = [item for item, price in event.items]
        if self.queue is not None:
            for item in names:
                self.queue.put((item, event.order_id))
            return
        self.made.append(event.order_id)
        print(f"kitchen: making {', '.join(names)} for order {event.order_id}")
        ready = OrderReady(event.order_id)
        print(f"kitchen: published {ready}")
        self.bus.publish(ready)
