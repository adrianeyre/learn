from cafe.messages import OrderPlaced


class Loyalty:
    """One point for every 50p a customer spends."""

    def __init__(self, bus, find_order):
        self.down = False
        self.points = {}
        self.find_order = find_order
        bus.subscribe(OrderPlaced, "loyalty", self.on_order_placed)

    def on_order_placed(self, event):
        if self.down:
            raise RuntimeError("loyalty is down")
        order = self.find_order(event.order_id)
        if order.customer is None:
            return
        self.points[order.customer] = self.points.get(order.customer, 0) + order.total // 50
        print(f"loyalty: {order.customer} has {self.points[order.customer]} points")
