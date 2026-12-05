from cafe.sheet import make_sheet_db


def test_the_sheet_has_a_row_for_each_item_ordered(tmp_path):
    conn = make_sheet_db(tmp_path / "sheet.db")
    assert conn.execute("SELECT count(*) FROM order_sheet").fetchone() == (46,)
    assert conn.execute("SELECT count(*) FROM customers").fetchone() == (0,)


def test_the_sheet_repeats_a_customers_email_on_every_row(tmp_path):
    conn = make_sheet_db(tmp_path / "sheet.db")
    rows = conn.execute("SELECT count(*) FROM order_sheet WHERE customer_email = 'priya@example.com'").fetchone()
    assert rows == (9,)
