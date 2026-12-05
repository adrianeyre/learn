from cafe.inbox import Inbox
from cafe.messages import GiveGoodwillPoints, GoodwillPointsGiven, OrderPlaced


def points_for(order):
    return order.total // 50  # one point for every 50p


class Loyalty:
    """One point for every 50p a customer spends. Points aren't kept anywhere: they're worked out from the events."""

    def __init__(self, bus):
        self.bus = bus
        self.down = False
        self.inbox = Inbox("loyalty")
        bus.subscribe(OrderPlaced, "loyalty", self.on_order_placed)
        bus.handle(GiveGoodwillPoints, "loyalty", self.give_goodwill)

    def on_order_placed(self, event):
        if self.down:
            raise RuntimeError("loyalty is down")
        if not self.inbox.first_time(event):
            return
        if event.customer is not None:
            print(f"loyalty: +{points_for(event)} points for {event.customer}")

    def give_goodwill(self, command):
        event = GoodwillPointsGiven(command.customer, command.points, command.reason)
        print(f"loyalty: published {event}")
        self.bus.publish(event)

    def points(self, customer):
        """Replays every event to work out a customer's points now."""
        total = 0
        for event in self.bus.store.events(OrderPlaced, GoodwillPointsGiven):
            if event.customer != customer:
                continue
            total += points_for(event) if isinstance(event, OrderPlaced) else event.points
        return total
