"""The café's drinks, and the add-ons that wrap them. Each add-on is a decorator: it wraps a drink and adds to it."""


class Drink:
    """A drink with no add-ons. Each kind of drink sets its own name and price."""

    name = "drink"
    price = 0

    def cost(self):
        return self.price

    def description(self):
        return self.name


class Espresso(Drink):
    name, price = "Espresso", 220


class Latte(Drink):
    name, price = "Latte", 320


class Cappuccino(Drink):
    name, price = "Cappuccino", 320


class Tea(Drink):
    name, price = "Tea", 200


class AddOn(Drink):
    """A decorator: it wraps a drink, looks just like a drink, and adds its own name and price."""

    def __init__(self, drink):
        self.drink = drink

    def cost(self):
        return self.drink.cost() + self.price

    def description(self):
        return f"{self.drink.description()}, {self.name}"


class OatMilk(AddOn):
    name, price = "oat milk", 40


class ExtraShot(AddOn):
    name, price = "extra shot", 60


class VanillaSyrup(AddOn):
    name, price = "vanilla syrup", 50
