from cafe.messages import OrderPlaced


class Loyalty:
    """One point for every 50p a customer spends."""

    def __init__(self, bus):
        self.down = False
        self.points = {}
        bus.subscribe(OrderPlaced, "loyalty", self.on_order_placed)

    def on_order_placed(self, event):
        if self.down:
            raise RuntimeError("loyalty is down")
        if event.customer is None:
            return
        self.points[event.customer] = self.points.get(event.customer, 0) + event.total // 50
        print(f"loyalty: {event.customer} has {self.points[event.customer]} points")
