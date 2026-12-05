"""The till: where staff start orders, add drinks and take payment."""

from cafe.drinks import Cappuccino, Espresso, ExtraShot, Latte, OatMilk, Tea, VanillaSyrup
from cafe.orders import Order


class Till:
    def __init__(self, reader):
        self.reader = reader
        self.next_number = 1
        self.order = None

    def new_order(self):
        self.order = Order(self.next_number)
        self.next_number += 1
        return self.order

    def add_drink(self, name, *add_ons):
        if name == "espresso":
            drink = Espresso()
        elif name == "latte":
            drink = Latte()
        elif name == "cappuccino":
            drink = Cappuccino()
        elif name == "tea":
            drink = Tea()
        else:
            raise ValueError(f"unknown drink: {name}")
        for add_on in add_ons:
            if add_on == "oat-milk":
                drink = OatMilk(drink)
            elif add_on == "extra-shot":
                drink = ExtraShot(drink)
            elif add_on == "vanilla-syrup":
                drink = VanillaSyrup(drink)
            else:
                raise ValueError(f"unknown add-on: {add_on}")
        self.order.add(drink)
        return drink

    def set_discount(self, discount):
        self.order.discount = discount

    def pay(self):
        return self.reader.charge(self.order.total())
