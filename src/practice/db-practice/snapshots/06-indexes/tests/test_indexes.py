from cafe.orders import ORDERS_FOR_CUSTOMER


def plan(conn, sql, *params):
    """What EXPLAIN QUERY PLAN says SQLite will do, one step per line."""
    return [row[3] for row in conn.execute(f"EXPLAIN QUERY PLAN {sql}", params)]


def test_finding_a_customers_orders_uses_an_index(db):
    steps = plan(db, ORDERS_FOR_CUSTOMER, 42)
    assert any(step.startswith("SEARCH orders USING") and "INDEX" in step for step in steps), steps
    assert not any(step.startswith("SCAN orders") for step in steps), steps


def test_the_index_already_has_each_customers_orders_in_time_order(db):
    steps = plan(db, ORDERS_FOR_CUSTOMER, 42)
    assert not any("TEMP B-TREE" in step for step in steps), steps


def test_a_unique_column_gets_an_index_of_its_own(db):
    steps = plan(db, "SELECT * FROM customers WHERE email = ?", "priya@example.com")
    assert steps == ["SEARCH customers USING INDEX sqlite_autoindex_customers_1 (email=?)"]
