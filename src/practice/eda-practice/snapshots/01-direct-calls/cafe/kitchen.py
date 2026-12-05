class Kitchen:
    """Makes what was ordered."""

    def __init__(self):
        self.down = False
        self.made = []

    def make(self, order):
        if self.down:
            raise RuntimeError("kitchen is down")
        self.made.append(order.order_id)
        print(f"kitchen: making {', '.join(order.items)} for order {order.order_id}")
