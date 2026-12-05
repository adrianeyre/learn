"""Till commands. Each button press becomes an object that can do its job, and undo it again."""

from cafe.discounts import name_of


class AddDrink:
    def __init__(self, order, drink):
        self.order = order
        self.drink = drink

    def execute(self):
        self.order.add(self.drink)

    def undo(self):
        self.order.remove(self.drink)

    def describe(self):
        return f"add {self.drink.description()}"


class SetDiscount:
    def __init__(self, order, discount):
        self.order = order
        self.discount = discount
        self.previous = None

    def execute(self):
        self.previous = self.order.discount
        self.order.discount = self.discount

    def undo(self):
        self.order.discount = self.previous

    def describe(self):
        return f"set discount to {name_of(self.discount)}"
