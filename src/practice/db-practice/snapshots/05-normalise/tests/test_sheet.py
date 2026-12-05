import pytest

from cafe.orders import order_total
from cafe.sheet import make_sheet_db, normalise


@pytest.fixture
def sheet(tmp_path):
    conn = make_sheet_db(tmp_path / "sheet.db")
    yield conn
    conn.close()


def count(conn, table):
    return conn.execute(f"SELECT count(*) FROM {table}").fetchone()[0]


def test_the_sheet_has_a_row_for_each_item_ordered(sheet):
    assert count(sheet, "order_sheet") == 46
    assert count(sheet, "customers") == 0


def test_the_sheet_repeats_a_customers_email_on_every_row(sheet):
    rows = sheet.execute("SELECT count(*) FROM order_sheet WHERE customer_email = 'priya@example.com'").fetchone()
    assert rows == (9,)


def test_normalising_stores_each_customer_and_menu_item_once(sheet):
    normalise(sheet)
    assert count(sheet, "customers") == 7
    assert count(sheet, "menu_items") == 11
    assert sheet.execute("SELECT count(*) FROM customers WHERE email = 'priya@example.com'").fetchone() == (1,)


def test_normalising_keeps_every_order_and_line(sheet):
    normalise(sheet)
    assert count(sheet, "orders") == 27
    assert count(sheet, "order_lines") == 46
    assert order_total(sheet, 14) == 2 * 280 + 2 * 450


def test_changing_an_email_is_now_one_update_to_one_row(sheet):
    normalise(sheet)
    cursor = sheet.execute("UPDATE customers SET email = 'priya.shah@example.com' WHERE email = 'priya@example.com'")
    assert cursor.rowcount == 1


def test_the_sheet_could_never_hold_what_was_never_ordered(sheet):
    normalise(sheet)
    names = {name for (name,) in sheet.execute("SELECT name FROM menu_items")}
    assert "Peppermint Tea" not in names
    assert "Zara Khan" not in {name for (name,) in sheet.execute("SELECT name FROM customers")}
