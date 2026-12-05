-- Allergens. A menu item can contain many allergens, and one allergen is in many menu items: a many-to-many
-- relationship. Neither table can hold it alone, so a join table holds one row for each (menu item, allergen) pair.

CREATE TABLE allergens (
  id   INTEGER PRIMARY KEY,
  name TEXT    NOT NULL UNIQUE
) STRICT;

CREATE TABLE menu_item_allergens (
  menu_item_id INTEGER NOT NULL REFERENCES menu_items (id),
  allergen_id  INTEGER NOT NULL REFERENCES allergens (id),
  PRIMARY KEY (menu_item_id, allergen_id)
) STRICT;
