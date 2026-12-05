import sqlite3

import pytest

from cafe.db import connect
from cafe.orders import UnknownItem, place_order


def everything(conn):
    """Every row of the tables an order touches, to compare before and after."""
    return [
        conn.execute(f"SELECT * FROM {table} ORDER BY 1, 2").fetchall()
        for table in ("orders", "order_lines", "stock")
    ]


def test_running_out_of_stock_half_way_leaves_no_half_done_order(db):
    before = everything(db)
    with pytest.raises(sqlite3.IntegrityError, match="CHECK constraint failed: on_hand >= 0"):
        place_order(db, 1, {"Latte": 1, "Brownie": 11}, "2026-04-27 08:00")
    assert everything(db) == before


def test_an_item_not_on_the_menu_leaves_no_half_done_order(db):
    before = everything(db)
    with pytest.raises(UnknownItem):
        place_order(db, 1, {"Latte": 1, "Pizza": 1}, "2026-04-27 08:00")
    assert everything(db) == before


def test_a_failed_order_leaves_no_transaction_open(db):
    with pytest.raises(sqlite3.IntegrityError):
        place_order(db, 1, {"Latte": 1, "Brownie": 11}, "2026-04-27 08:00")
    assert not db.in_transaction


def test_a_committed_order_is_there_for_another_connection(db, db_path):
    order_id = place_order(db, 1, {"Latte": 1}, "2026-04-27 08:00")
    other = connect(db_path)
    assert other.execute("SELECT customer_id FROM orders WHERE id = ?", (order_id,)).fetchone() == (1,)
    other.close()
