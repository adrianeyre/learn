from cafe.files import count_orders, read_rows, sold, two_tills_with_a_database, two_tills_with_a_file


def test_the_file_holds_the_same_orders_as_the_database(db):
    rows = read_rows()
    assert count_orders(rows) == db.execute("SELECT count(*) FROM orders").fetchone()[0]
    assert len(rows) == db.execute("SELECT count(*) FROM order_lines").fetchone()[0]


def test_adding_up_in_python_gives_the_same_answer_as_sql(db):
    (in_sql,) = db.execute(
        "SELECT sum(quantity) FROM order_lines JOIN menu_items ON menu_items.id = menu_item_id WHERE name = 'Latte'"
    ).fetchone()
    assert sold("Latte") == in_sql


def test_two_tills_saving_the_file_lose_an_order(tmp_path):
    rows = two_tills_with_a_file(tmp_path)
    assert count_orders(rows) == 28
    assert [row["customer_name"] for row in rows if row["order_id"] == "28"] == ["Sam Lee"]


def test_two_tills_adding_to_the_database_keep_both(tmp_path):
    assert two_tills_with_a_database(tmp_path) == 29
