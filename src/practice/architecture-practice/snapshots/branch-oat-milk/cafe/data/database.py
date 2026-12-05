"""One SQLite file, data/cafe.db, created fresh with the café's starting data."""

import sqlite3
from pathlib import Path

SCHEMA = """
CREATE TABLE menu (id TEXT PRIMARY KEY, name TEXT, price_pence INTEGER, kind TEXT,
                   milk_ml INTEGER, coffee_g INTEGER, croissants INTEGER);
CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT, items TEXT, total_pence INTEGER, milk TEXT);
CREATE TABLE loyalty_cards (customer TEXT PRIMARY KEY, stamps INTEGER, free_drinks INTEGER);
CREATE TABLE stock (ingredient TEXT PRIMARY KEY, amount INTEGER, reorder_below INTEGER);
INSERT INTO menu VALUES ('latte', 'Latte', 320, 'drink', 250, 18, 0),
                        ('flat_white', 'Flat white', 300, 'drink', 150, 18, 0),
                        ('espresso', 'Espresso', 220, 'drink', 0, 18, 0),
                        ('croissant', 'Croissant', 260, 'food', 0, 0, 1);
INSERT INTO loyalty_cards VALUES ('C7', 6, 0), ('C19', 2, 1);
INSERT INTO stock VALUES ('milk_ml', 5000, 1000), ('coffee_g', 1000, 200), ('croissants', 5, 4),
                         ('oat_ml', 2000, 500);
"""


def create_database(data_dir):
    Path(data_dir).mkdir(parents=True, exist_ok=True)
    (Path(data_dir) / "cafe.db").unlink(missing_ok=True)
    db = sqlite3.connect(Path(data_dir) / "cafe.db", check_same_thread=False)
    db.row_factory = sqlite3.Row
    db.executescript(SCHEMA)
    db.commit()
    return db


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
