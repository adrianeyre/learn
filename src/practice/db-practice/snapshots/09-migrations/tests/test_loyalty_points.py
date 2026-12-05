import sqlite3

import pytest

from cafe.migrate import MIGRATIONS, migrate, version


def test_every_customer_starts_with_no_loyalty_points(db):
    assert db.execute("SELECT DISTINCT loyalty_points FROM customers").fetchall() == [(0,)]


def test_loyalty_points_can_not_go_below_zero(db):
    with pytest.raises(sqlite3.IntegrityError, match="CHECK constraint failed"):
        db.execute("UPDATE customers SET loyalty_points = -1 WHERE id = 1")


def test_an_old_database_is_brought_up_to_date_without_losing_data(tmp_path):
    # Pretend this database was made before the loyalty points migration: only migrations 001 to 003 are copied.
    for path in sorted(MIGRATIONS.glob("00[1-3]_*.sql")):
        (tmp_path / path.name).write_text(path.read_text(encoding="utf-8"), encoding="utf-8")
    old = sqlite3.connect(tmp_path / "old.db", autocommit=True)
    migrate(old, tmp_path)
    old.execute("INSERT INTO customers (name, email) VALUES ('Priya Shah', 'priya@example.com')")
    assert version(old) == 3

    assert migrate(old)[0] == "004_add_loyalty_points.sql"
    assert old.execute("SELECT name, loyalty_points FROM customers").fetchall() == [("Priya Shah", 0)]
    old.close()
