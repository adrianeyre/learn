from cafe.inbox import Inbox
from cafe.messages import ItemRestocked, OrderPlaced, RestockItem

# What uses up stock: lattes use milk, and food uses itself.
USES = {"latte": "milk", "scone": "scones", "croissant": "croissants"}


class Stock:
    """Counts what's left in the stock room."""

    def __init__(self, bus):
        self.bus = bus
        self.down = False
        self.inbox = Inbox("stock")
        self.left = {"milk": 10, "scones": 5, "croissants": 5}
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
        if not self.inbox.first_time(event):
            return
        used = [USES[item] for item, price in event.items if item in USES]
        for thing in used:
            self.left[thing] -= 1
        if used:
            print("stock: " + ", ".join(f"{thing} {self.left[thing]} left" for thing in dict.fromkeys(used)))
