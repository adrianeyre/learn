import sqlite3

import pytest

from cafe.build import counts


def test_the_sample_data_is_small_enough_to_read(db):
    assert counts(db) == "8 customers, 12 menu items, 27 orders, 46 order lines"


def test_every_menu_item_has_a_stock_count(db):
    assert db.execute("SELECT count(*) FROM stock").fetchone() == (12,)


def test_strict_tables_check_each_value_has_the_right_type(db):
    with pytest.raises(sqlite3.IntegrityError, match="cannot store TEXT value in INTEGER column"):
        db.execute("INSERT INTO order_lines VALUES (1, 2, 'two', 250)")
