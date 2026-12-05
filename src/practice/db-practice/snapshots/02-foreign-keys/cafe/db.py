"""Opening the café's database: one SQLite file, cafe.db, which `python -m cafe.build` makes."""

import sqlite3

DEFAULT_PATH = "cafe.db"


def connect(path=DEFAULT_PATH, timeout=5.0):
    """Open the café's database.

    autocommit=True means Python adds no transactions of its own: each statement is saved as soon as it runs,
    unless you start a transaction yourself with BEGIN and end it with COMMIT or ROLLBACK (Lesson 7). If another
    connection is writing, wait up to `timeout` seconds before giving up with "database is locked" (Lesson 8).
    """
    conn = sqlite3.connect(path, autocommit=True, timeout=timeout)
    # SQLite only checks foreign keys when each connection asks it to. Without this, an order can point at a
    # customer who doesn't exist.
    conn.execute("PRAGMA foreign_keys = ON")
    return conn
