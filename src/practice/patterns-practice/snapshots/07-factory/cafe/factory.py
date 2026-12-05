"""The drink factory: the one place that turns names such as "latte" and "oat-milk" into drink objects."""

from cafe.drinks import Cappuccino, Espresso, ExtraShot, Latte, OatMilk, Tea, VanillaSyrup

DRINKS = {"espresso": Espresso, "latte": Latte, "cappuccino": Cappuccino, "tea": Tea}
ADD_ONS = {"oat-milk": OatMilk, "extra-shot": ExtraShot, "vanilla-syrup": VanillaSyrup}


def make_drink(name, *add_ons):
    """Make the named drink, then wrap it in each add-on in turn."""
    if name not in DRINKS:
        raise ValueError(f"unknown drink: {name}")
    drink = DRINKS[name]()
    for add_on in add_ons:
        if add_on not in ADD_ONS:
            raise ValueError(f"unknown add-on: {add_on}")
        drink = ADD_ONS[add_on](drink)
    return drink
