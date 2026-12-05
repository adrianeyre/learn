import sqlite3

import pytest

ALLERGENS_IN = """
SELECT allergens.name
FROM menu_items
JOIN menu_item_allergens ON menu_item_allergens.menu_item_id = menu_items.id
JOIN allergens ON allergens.id = menu_item_allergens.allergen_id
WHERE menu_items.name = ?
ORDER BY allergens.name
"""

ITEMS_WITH = """
SELECT menu_items.name
FROM allergens
JOIN menu_item_allergens ON menu_item_allergens.allergen_id = allergens.id
JOIN menu_items ON menu_items.id = menu_item_allergens.menu_item_id
WHERE allergens.name = ?
ORDER BY menu_items.name
"""


def test_one_menu_item_has_many_allergens(db):
    assert [name for (name,) in db.execute(ALLERGENS_IN, ("Brownie",))] == ["eggs", "gluten", "milk", "nuts"]


def test_one_allergen_is_in_many_menu_items(db):
    assert [name for (name,) in db.execute(ITEMS_WITH, ("gluten",))] == [
        "Blueberry Muffin",
        "Brownie",
        "Cheese Toastie",
        "Croissant",
    ]


def test_an_item_with_no_allergens_has_no_rows(db):
    assert db.execute(ALLERGENS_IN, ("Espresso",)).fetchall() == []


def test_the_join_table_holds_each_pair_once(db):
    with pytest.raises(sqlite3.IntegrityError, match="UNIQUE constraint failed"):
        db.execute("INSERT INTO menu_item_allergens (menu_item_id, allergen_id) VALUES (12, 4)")


def test_the_join_table_only_joins_rows_that_exist(db):
    with pytest.raises(sqlite3.IntegrityError, match="FOREIGN KEY constraint failed"):
        db.execute("INSERT INTO menu_item_allergens (menu_item_id, allergen_id) VALUES (12, 99)")
