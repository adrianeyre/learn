"""The café's database: the menu and the accounts, in SQLite (part of Python's standard library). It lives in
memory, so restarting the server starts again from cafe/data.py."""

import sqlite3
import threading

from cafe.data import ACCOUNTS, MENU
from cafe.passwords import hash_password

_db = sqlite3.connect(":memory:", check_same_thread=False)
_lock = threading.Lock()  # the server answers several requests at once; SQLite takes one at a time
_db.execute("CREATE TABLE menu (id TEXT PRIMARY KEY, name TEXT, price_pence INTEGER, available INTEGER)")
_db.execute("CREATE TABLE accounts (id TEXT PRIMARY KEY, email TEXT UNIQUE, name TEXT, role TEXT, password_hash TEXT)")
_db.executemany(
    "INSERT INTO menu VALUES (?, ?, ?, ?)",
    [(item_id, name, price, int(available)) for item_id, (name, price, available) in MENU.items()],
)
_db.executemany(
    "INSERT INTO accounts VALUES (?, ?, ?, ?, ?)",
    [(i, email, name, role, hash_password(password)) for i, email, name, role, password in ACCOUNTS],
)


def query(sql: str, params: tuple = ()) -> list[tuple]:
    """Run one SQL statement and return every row it finds."""
    with _lock:
        return _db.execute(sql, params).fetchall()
