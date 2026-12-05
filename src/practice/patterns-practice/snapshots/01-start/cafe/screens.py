"""The screens that tell customers their order is ready."""


class Screen:
    """A screen that shows ready orders. It prints each line and keeps a list of them."""

    def __init__(self, name):
        self.name = name
        self.lines = []

    def order_ready(self, number):
        line = f"{self.name}: order {number} is ready"
        self.lines.append(line)
        print(line)
