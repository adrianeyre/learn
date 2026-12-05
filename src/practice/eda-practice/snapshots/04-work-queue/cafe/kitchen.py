from cafe.messages import OrderPlaced, OrderReady


class Kitchen:
    """Makes what was ordered."""

    def __init__(self, bus, find_order):
        self.bus = bus
        self.down = False
        self.made = []
        self.queue = None  # in a rush, drinks go on a work queue for the baristas
        self.find_order = find_order
        bus.subscribe(OrderPlaced, "kitchen", self.on_order_placed)

    def on_order_placed(self, event):
        if self.down:
            raise RuntimeError("kitchen is down")
        order = self.find_order(event.order_id)
        if self.queue is not None:
            for item in order.items:
                self.queue.put((item, order.order_id))
            return
        self.made.append(order.order_id)
        print(f"kitchen: making {', '.join(order.items)} for order {order.order_id}")
        ready = OrderReady(order.order_id)
        print(f"kitchen: published {ready}")
        self.bus.publish(ready)
