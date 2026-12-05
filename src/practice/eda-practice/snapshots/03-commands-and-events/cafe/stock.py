from cafe.messages import ItemRestocked, OrderPlaced, RestockItem

# What uses up stock: lattes use milk, and food uses itself.
USES = {"latte": "milk", "scone": "scones", "croissant": "croissants"}


class Stock:
    """Counts what's left in the stock room."""

    def __init__(self, bus, find_order):
        self.bus = bus
        self.down = False
        self.left = {"milk": 10, "scones": 5, "croissants": 5}
        self.find_order = find_order
        bus.subscribe(OrderPlaced, "stock", self.on_order_placed)
        bus.handle(RestockItem, "stock", self.restock)

    def restock(self, command):
        if command.thing not in self.left:
            raise ValueError(f"the stock room doesn't keep {command.thing}")
        self.left[command.thing] += command.amount
        event = ItemRestocked(command.thing, self.left[command.thing])
        print(f"stock: published {event}")
        self.bus.publish(event)

    def on_order_placed(self, event):
        if self.down:
            raise RuntimeError("stock is down")
        order = self.find_order(event.order_id)
        used = [USES[item] for item in order.items if item in USES]
        for thing in used:
            self.left[thing] -= 1
        if used:
            print("stock: " + ", ".join(f"{thing} {self.left[thing]} left" for thing in dict.fromkeys(used)))
