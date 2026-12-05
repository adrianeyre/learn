"""The till: where staff start orders, add drinks and take payment."""

from cafe.drinks import Drink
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
        drink = Drink(
            name,
            oat_milk="oat-milk" in add_ons,
            extra_shots=add_ons.count("extra-shot"),
            vanilla_syrup="vanilla-syrup" in add_ons,
        )
        self.order.add(drink)
        return drink

    def set_discount(self, discount):
        self.order.discount = discount

    def pay(self):
        return self.reader.charge(self.order.total())
