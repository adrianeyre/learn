class Loyalty:
    """One point for every 50p a customer spends."""

    def __init__(self):
        self.down = False
        self.points = {}

    def add_points(self, order):
        if self.down:
            raise RuntimeError("loyalty is down")
        if order.customer is None:
            return
        self.points[order.customer] = self.points.get(order.customer, 0) + order.total // 50
        print(f"loyalty: {order.customer} has {self.points[order.customer]} points")
