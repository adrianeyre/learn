"""The Catalogue: how the supplier packs each Ingredient."""

from dataclasses import dataclass

from cafe.supplies.quantity import Quantity


@dataclass(frozen=True)
class Pack:
    """A value object: how the supplier sells an Ingredient, such as milk in 2 litre bottles."""

    name: str
    size: Quantity


CATALOGUE = {
    "milk": Pack("2 litre bottle", Quantity(2000, "ml")),
    "coffee": Pack("1 kg bag", Quantity(1000, "g")),
    "tea": Pack("box of 80 tea bags", Quantity(80, "bags")),
    "croissant": Pack("box of 12 croissants", Quantity(12, "pieces")),
}
