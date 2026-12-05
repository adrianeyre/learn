"""Online orders arrive as lines of text, such as "latte + oat-milk + extra-shot"."""

from cafe.drinks import Drink


def parse_drink(text):
    name, *add_ons = [part.strip() for part in text.split("+")]
    return Drink(
        name,
        oat_milk="oat-milk" in add_ons,
        extra_shots=add_ons.count("extra-shot"),
        vanilla_syrup="vanilla-syrup" in add_ons,
    )
