"""Each module's rules, tested through its public interface."""

from cafe.database import create_database
from cafe.loyalty import Loyalty
from cafe.supplies import Supplies


def test_loyalty_gives_a_stamp_per_drink_and_a_free_drink_for_every_eight(tmp_path):
    loyalty = Loyalty(create_database(tmp_path))
    assert loyalty.add_stamps("C7", 1, ["latte", "croissant", "espresso", "flat_white"]) == {
        "customer": "C7", "stamps": 1, "free_drinks": 1}


def test_supplies_uses_up_each_items_recipe(tmp_path):
    supplies = Supplies(create_database(tmp_path))
    supplies.use(["latte", "croissant", "croissant"])
    assert supplies.levels() == {"milk_ml": 4750, "coffee_g": 982, "croissants": 3, "reorder": ["croissants"]}
