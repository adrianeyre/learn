import sqlite3

import pytest


def test_an_order_for_a_customer_who_does_not_exist_is_rejected(db):
    with pytest.raises(sqlite3.IntegrityError, match="FOREIGN KEY constraint failed"):
        db.execute("INSERT INTO orders (customer_id, placed_at) VALUES (99, '2026-04-27 08:00')")


def test_a_customer_with_orders_can_not_be_deleted(db):
    with pytest.raises(sqlite3.IntegrityError, match="FOREIGN KEY constraint failed"):
        db.execute("DELETE FROM customers WHERE id = 1")


def test_two_rows_can_not_share_a_primary_key(db):
    with pytest.raises(sqlite3.IntegrityError, match="UNIQUE constraint failed: customers.id"):
        db.execute("INSERT INTO customers (id, name, email) VALUES (1, 'Ana Silva', 'ana@example.com')")


def test_two_customers_can_not_share_an_email(db):
    with pytest.raises(sqlite3.IntegrityError, match="UNIQUE constraint failed: customers.email"):
        db.execute("INSERT INTO customers (name, email) VALUES ('Priya Patel', 'priya@example.com')")


def test_a_customer_must_have_a_name(db):
    with pytest.raises(sqlite3.IntegrityError, match="NOT NULL constraint failed: customers.name"):
        db.execute("INSERT INTO customers (email) VALUES ('ana@example.com')")


def test_a_price_must_be_more_than_nothing(db):
    with pytest.raises(sqlite3.IntegrityError, match="CHECK constraint failed: price_pence > 0"):
        db.execute("INSERT INTO menu_items (name, category, price_pence) VALUES ('Tap Water', 'drink', 0)")


def test_a_new_customer_gets_the_next_id(db):
    cursor = db.execute("INSERT INTO customers (name, email) VALUES ('Ana Silva', 'ana@example.com')")
    assert cursor.lastrowid == 9
