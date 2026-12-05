"""The till: rings up one customer's order, with an undo button."""

from cafe.menu import find_item


class Till:
    def __init__(self):
        self.items = []  # a Python list used as a stack: add to the end, take from the end

    def add(self, name):
        item = find_item(name)
        if item is None:
            raise ValueError(f"{name} isn't on the menu")
        self.items.append(item)
        return item

    def undo(self):
        """Takes off the last item added (last in, first out), or does nothing if there isn't one."""
        if not self.items:
            return None
        return self.items.pop()

    def total(self):
        return sum(item.price for item in self.items)
