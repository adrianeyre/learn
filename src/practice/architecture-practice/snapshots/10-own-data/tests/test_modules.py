"""Each module's rules, tested through its public interface."""

from cafe.database import connect, create_database
from cafe.loyalty import Loyalty
from cafe.migrations import move_loyalty_data
from cafe.supplies import Supplies


def test_loyalty_gives_a_stamp_per_drink_and_a_free_drink_for_every_eight(tmp_path):
    create_database(tmp_path)
    move_loyalty_data(tmp_path)
    loyalty = Loyalty(connect(tmp_path, "loyalty.db"))
    assert loyalty.add_stamps("C7", 1, ["latte", "croissant", "espresso", "flat_white"]) == {
        "customer": "C7", "stamps": 1, "free_drinks": 1}


def test_supplies_uses_up_each_items_recipe(tmp_path):
    supplies = Supplies(create_database(tmp_path))
    supplies.use(["latte", "croissant", "croissant"])
    assert supplies.levels() == {"milk_ml": 4750, "coffee_g": 982, "croissants": 3, "reorder": ["croissants"]}
