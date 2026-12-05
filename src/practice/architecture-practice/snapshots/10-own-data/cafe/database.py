"""The café's main database, data/cafe.db, shared by Ordering and Supplies. Each module has its own tables.

Loyalty's tables start here too, as they always have, and move to data/loyalty.db when the café starts
(see cafe/migrations.py)."""

import sqlite3
from pathlib import Path

SCHEMA = """
-- Ordering's tables
CREATE TABLE menu (id TEXT PRIMARY KEY, name TEXT, price_pence INTEGER, kind TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT, items TEXT, total_pence INTEGER);
CREATE TABLE pending_stamps (order_id INTEGER PRIMARY KEY, customer TEXT, items TEXT);
INSERT INTO menu VALUES ('latte', 'Latte', 320, 'drink'), ('flat_white', 'Flat white', 300, 'drink'),
                        ('espresso', 'Espresso', 220, 'drink'), ('croissant', 'Croissant', 260, 'food');
-- Loyalty's tables
CREATE TABLE loyalty_cards (customer TEXT PRIMARY KEY, stamps INTEGER, free_drinks INTEGER);
CREATE TABLE stamped_orders (order_id INTEGER PRIMARY KEY);
INSERT INTO loyalty_cards VALUES ('C7', 6, 0), ('C19', 2, 1);
-- Supplies' tables
CREATE TABLE recipes (item TEXT, ingredient TEXT, amount INTEGER);
CREATE TABLE stock (ingredient TEXT PRIMARY KEY, amount INTEGER, reorder_below INTEGER);
INSERT INTO recipes VALUES ('latte', 'milk_ml', 250), ('latte', 'coffee_g', 18), ('flat_white', 'milk_ml', 150),
                           ('flat_white', 'coffee_g', 18), ('espresso', 'coffee_g', 18), ('croissant', 'croissants', 1);
INSERT INTO stock VALUES ('milk_ml', 5000, 1000), ('coffee_g', 1000, 200), ('croissants', 5, 4);
"""


def create_database(data_dir):
    Path(data_dir).mkdir(parents=True, exist_ok=True)
    (Path(data_dir) / "cafe.db").unlink(missing_ok=True)
    db = connect(data_dir)
    db.executescript(SCHEMA)
    db.commit()
    return db


def connect(data_dir, name="cafe.db"):
    db = sqlite3.connect(Path(data_dir) / name, check_same_thread=False, timeout=10)
    db.row_factory = sqlite3.Row
    return db


def tables(data_dir):
    """Every database file in data_dir, and the tables in each."""
    found = {}
    for path in sorted(Path(data_dir).glob("*.db")):
        db = sqlite3.connect(path)
        found[path.name] = [row[0] for row in db.execute("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")]
        db.close()
    return found


class Transaction:
    """with Transaction(db): ... saves every change together, or none of them if something goes wrong."""

    def __init__(self, db):
        self.db = db

    def __enter__(self):
        return self

    def __exit__(self, error, *_):
        if error:
            self.db.rollback()
        else:
            self.db.commit()
