-- The Learn Café's first tables: who buys, what's on the menu, what they ordered, and what's left in stock.
-- STRICT makes SQLite check every value's type, as most databases do: 'two' can't go in an INTEGER column.

CREATE TABLE customers (
  id    INTEGER PRIMARY KEY,
  name  TEXT    NOT NULL,
  email TEXT    NOT NULL UNIQUE
) STRICT;

CREATE TABLE menu_items (
  id          INTEGER PRIMARY KEY,
  name        TEXT    NOT NULL UNIQUE,
  category    TEXT    NOT NULL CHECK (category IN ('drink', 'food')),
  price_pence INTEGER NOT NULL CHECK (price_pence > 0)
) STRICT;

CREATE TABLE orders (
  id          INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers (id),
  placed_at   TEXT    NOT NULL -- 'YYYY-MM-DD HH:MM', so sorting the text sorts by time
) STRICT;

-- An order has many menu items, and a menu item is on many orders: this table joins the two.
CREATE TABLE order_lines (
  order_id     INTEGER NOT NULL REFERENCES orders (id),
  menu_item_id INTEGER NOT NULL REFERENCES menu_items (id),
  quantity     INTEGER NOT NULL CHECK (quantity > 0),
  price_pence  INTEGER NOT NULL CHECK (price_pence > 0), -- the price it was sold at
  PRIMARY KEY (order_id, menu_item_id)
) STRICT;

-- One row for each menu item: how many cups or portions are left.
CREATE TABLE stock (
  menu_item_id INTEGER PRIMARY KEY REFERENCES menu_items (id),
  on_hand      INTEGER NOT NULL CHECK (on_hand >= 0)
) STRICT;
