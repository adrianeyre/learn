"""The kitchen makes the drinks. Anything that wants to know when an order is ready subscribes to it."""


class Kitchen:
    def __init__(self):
        self.listeners = []

    def subscribe(self, listener):
        """listener is anything with an order_ready(number) method, such as a Screen."""
        self.listeners.append(listener)

    def unsubscribe(self, listener):
        self.listeners.remove(listener)

    def start(self, order):
        order.start_brewing()

    def finish(self, order):
        order.mark_ready()
        for listener in self.listeners:
            listener.order_ready(order.number)
