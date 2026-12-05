"""Online orders arrive as lines of text, such as "latte + oat-milk + extra-shot"."""

from cafe.factory import make_drink


def parse_drink(text):
    name, *add_ons = [part.strip() for part in text.split("+")]
    return make_drink(name, *add_ons)
