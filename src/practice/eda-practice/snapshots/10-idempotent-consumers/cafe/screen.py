from cafe.inbox import Inbox
from cafe.messages import OrderPlaced, OrderReady

# An order only ever moves forwards: preparing, then ready.
STAGES = ["preparing", "ready"]


class Screen:
    """The screen above the counter that tells customers when their order is ready."""

    def __init__(self, bus):
        self.down = False
        self.showing = {}
        self.inbox = Inbox("screen")
        bus.subscribe(OrderPlaced, "screen", self.on_order_placed)
        bus.subscribe(OrderReady, "screen", self.on_order_ready)

    def move(self, order_id, stage):
        """Shows the order's new stage, unless it's already further on: then this event arrived late."""
        current = self.showing.get(order_id)
        if current and STAGES.index(current) >= STAGES.index(stage):
            print(f"screen: order {order_id} is already {current}, so a late '{stage}' is ignored")
            return False
        self.showing[order_id] = stage
        return True

    def on_order_placed(self, event):
        if self.inbox.first_time(event) and self.move(event.order_id, "preparing"):
            print(f"screen: order {event.order_id} preparing")

    def on_order_ready(self, event):
        if self.inbox.first_time(event) and self.move(event.order_id, "ready"):
            print(f"screen: order {event.order_id} ready to collect")
