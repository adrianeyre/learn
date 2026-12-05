from cafe.messages import OrderPlaced, OrderReady


class Kitchen:
    """Makes what was ordered."""

    def __init__(self, bus, find_order):
        self.bus = bus
        self.down = False
        self.made = []
        self.find_order = find_order
        bus.subscribe(OrderPlaced, "kitchen", self.on_order_placed)

    def on_order_placed(self, event):
        if self.down:
            raise RuntimeError("kitchen is down")
        order = self.find_order(event.order_id)
        self.made.append(order.order_id)
        print(f"kitchen: making {', '.join(order.items)} for order {order.order_id}")
        ready = OrderReady(order.order_id)
        print(f"kitchen: published {ready}")
        self.bus.publish(ready)
