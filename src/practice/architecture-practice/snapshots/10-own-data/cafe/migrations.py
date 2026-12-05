"""Moves Loyalty's data out of the shared database, data/cafe.db, into a database of its own, data/loyalty.db.

Loyalty used to read Ordering's menu table to tell drinks from food. Now it keeps its own copy of which items are
drinks, filled in here once, then kept in step by the menu-item-changed events Ordering publishes."""

import sqlite3
from pathlib import Path

LOYALTY_SCHEMA = """
CREATE TABLE loyalty_cards (customer TEXT PRIMARY KEY, stamps INTEGER, free_drinks INTEGER);
CREATE TABLE stamped_orders (order_id INTEGER PRIMARY KEY);
CREATE TABLE drinks (item TEXT PRIMARY KEY);
"""


def move_loyalty_data(data_dir):
    """Returns how many loyalty cards and drinks were copied."""
    (Path(data_dir) / "loyalty.db").unlink(missing_ok=True)
    db = sqlite3.connect(Path(data_dir) / "loyalty.db")
    db.executescript(LOYALTY_SCHEMA)
    db.execute("ATTACH DATABASE ? AS cafe", (str(Path(data_dir) / "cafe.db"),))
    db.execute("INSERT INTO loyalty_cards SELECT * FROM cafe.loyalty_cards")
    db.execute("INSERT INTO stamped_orders SELECT * FROM cafe.stamped_orders")
    db.execute("INSERT INTO drinks SELECT id FROM cafe.menu WHERE kind = 'drink'")
    db.commit()
    cards = db.execute("SELECT COUNT(*) FROM loyalty_cards").fetchone()[0]
    drinks = db.execute("SELECT COUNT(*) FROM drinks").fetchone()[0]
    db.execute("DROP TABLE cafe.loyalty_cards")
    db.execute("DROP TABLE cafe.stamped_orders")
    db.commit()
    db.close()
    return cards, drinks
