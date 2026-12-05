from cafe.messages import OrderPlaced, OrderReady


class Screen:
    """The screen above the counter that tells customers when their order is ready."""

    def __init__(self, bus):
        self.down = False
        self.showing = {}
        bus.subscribe(OrderPlaced, "screen", self.on_order_placed)
        bus.subscribe(OrderReady, "screen", self.on_order_ready)

    def on_order_placed(self, event):
        self.showing[event.order_id] = "preparing"
        print(f"screen: order {event.order_id} preparing")

    def on_order_ready(self, event):
        self.showing[event.order_id] = "ready"
        print(f"screen: order {event.order_id} ready to collect")
