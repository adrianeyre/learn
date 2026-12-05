"""The till: where staff start orders, add drinks and take payment. Every button press is a command."""

from cafe.commands import AddDrink, SetDiscount
from cafe.factory import make_drink
from cafe.orders import Order


class Till:
    def __init__(self, reader):
        self.reader = reader
        self.next_number = 1
        self.order = None
        self.history = []

    def new_order(self):
        self.order = Order(self.next_number)
        self.next_number += 1
        self.history = []
        return self.order

    def press(self, command):
        """Carry out a command, and keep it so the undo button can reverse it."""
        command.execute()
        self.history.append(command)

    def add_drink(self, name, *add_ons):
        drink = make_drink(name, *add_ons)
        self.press(AddDrink(self.order, drink))
        return drink

    def set_discount(self, discount):
        self.press(SetDiscount(self.order, discount))

    def undo(self):
        """The undo button: reverse the last command, if there is one, and return it."""
        if not self.history:
            return None
        command = self.history.pop()
        command.undo()
        return command

    def pay(self):
        return self.reader.charge(self.order.total())
