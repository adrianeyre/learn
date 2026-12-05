"""The kitchen makes the drinks. Anything that wants to know when an order is ready subscribes to it."""


class Kitchen:
    def __init__(self):
        self.listeners = []

    def subscribe(self, listener):
        """listener is any function (or other callable) that takes an order number."""
        self.listeners.append(listener)

    def unsubscribe(self, listener):
        self.listeners.remove(listener)

    def start(self, order):
        order.start_brewing()

    def finish(self, order):
        order.mark_ready()
        for listener in self.listeners:
            listener(order.number)
