from cafe.events import OrderPlaced

# What uses up stock: lattes use milk, and food uses itself.
USES = {"latte": "milk", "scone": "scones", "croissant": "croissants"}


class Stock:
    """Counts what's left in the stock room."""

    def __init__(self, bus, find_order):
        self.down = False
        self.left = {"milk": 10, "scones": 5, "croissants": 5}
        self.find_order = find_order
        bus.subscribe(OrderPlaced, "stock", self.on_order_placed)

    def on_order_placed(self, event):
        if self.down:
            raise RuntimeError("stock is down")
        order = self.find_order(event.order_id)
        used = [USES[item] for item in order.items if item in USES]
        for thing in used:
            self.left[thing] -= 1
        if used:
            print("stock: " + ", ".join(f"{thing} {self.left[thing]} left" for thing in dict.fromkeys(used)))
