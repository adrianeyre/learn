import pytest

from cafe.migrate import migrate, status, version


def test_a_built_database_has_had_every_migration(db):
    assert all(applied for _, applied in status(db))


def test_running_the_migrations_again_applies_nothing(db):
    assert migrate(db) == []


def test_migrations_run_in_number_order_and_once_each(db, tmp_path):
    (tmp_path / "900_add_phone.sql").write_text("ALTER TABLE customers ADD COLUMN phone TEXT;")
    (tmp_path / "001_create_tables.sql").write_text("")
    assert migrate(db, tmp_path) == ["900_add_phone.sql"]
    assert version(db) == 900
    assert migrate(db, tmp_path) == []


def test_a_failing_migration_leaves_no_change_behind(db, tmp_path):
    (tmp_path / "999_half_done.sql").write_text(
        "ALTER TABLE customers ADD COLUMN phone TEXT;\nINSERT INTO no_such_table VALUES (1);"
    )
    before = version(db)
    with pytest.raises(Exception, match="no such table"):
        migrate(db, tmp_path)
    columns = [row[1] for row in db.execute("PRAGMA table_info(customers)")]
    assert "phone" not in columns
    assert version(db) == before


def test_a_migration_must_be_named_with_its_number(db, tmp_path):
    (tmp_path / "add_phone.sql").write_text("")
    with pytest.raises(ValueError, match="004_add_phone.sql"):
        migrate(db, tmp_path)
