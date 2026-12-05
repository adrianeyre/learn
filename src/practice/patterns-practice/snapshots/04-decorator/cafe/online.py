"""Online orders arrive as lines of text, such as "latte + oat-milk + extra-shot"."""

from cafe.drinks import Cappuccino, Espresso, ExtraShot, Latte, OatMilk, Tea, VanillaSyrup


def parse_drink(text):
    name, *add_ons = [part.strip() for part in text.split("+")]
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
    return drink
