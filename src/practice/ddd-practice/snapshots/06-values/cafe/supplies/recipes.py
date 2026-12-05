"""What each Menu Item uses up from the stockroom. To Supplies, a latte is milk and coffee, not a price."""

from cafe.supplies.quantity import Quantity

RECIPES = {
    "latte": {"milk": Quantity(250, "ml"), "coffee": Quantity(18, "g")},
    "flat-white": {"milk": Quantity(150, "ml"), "coffee": Quantity(18, "g")},
    "tea": {"tea": Quantity(1, "bags")},
    "croissant": {"croissant": Quantity(1, "pieces")},
}
