"""The kitchen makes the drinks, then tells the screens when an order is ready."""


class Kitchen:
    def __init__(self, counter_screen, window_screen):
        self.counter_screen = counter_screen
        self.window_screen = window_screen

    def start(self, order):
        order.start_brewing()

    def finish(self, order):
        order.mark_ready()
        self.counter_screen.order_ready(order.number)
        self.window_screen.order_ready(order.number)
