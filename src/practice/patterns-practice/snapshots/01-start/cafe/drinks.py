"""The café's drinks. Each add-on is a flag on the drink."""

PRICES = {"espresso": 220, "latte": 320, "cappuccino": 320, "tea": 200}


class Drink:
    def __init__(self, name, oat_milk=False, extra_shots=0, vanilla_syrup=False):
        if name not in PRICES:
            raise ValueError(f"unknown drink: {name}")
        self.name = name
        self.oat_milk = oat_milk
        self.extra_shots = extra_shots
        self.vanilla_syrup = vanilla_syrup

    def cost(self):
        price = PRICES[self.name]
        if self.oat_milk:
            price += 40
        price += 60 * self.extra_shots
        if self.vanilla_syrup:
            price += 50
        return price

    def description(self):
        text = self.name.capitalize()
        if self.oat_milk:
            text += ", oat milk"
        text += ", extra shot" * self.extra_shots
        if self.vanilla_syrup:
            text += ", vanilla syrup"
        return text
