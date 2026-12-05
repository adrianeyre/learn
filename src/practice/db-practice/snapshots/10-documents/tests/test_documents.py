import sqlite3

import pytest

from cafe.documents import copy_orders, load_document, order_as_document, orders_containing, save_document


def test_an_order_becomes_one_document_with_everything_in_it(db):
    assert order_as_document(db, 1) == {
        "id": 1,
        "placed_at": "2026-04-13 08:05",
        "customer": {"name": "Priya Shah", "email": "priya@example.com"},
        "lines": [
            {"item": "Latte", "quantity": 1, "price_pence": 280},
            {"item": "Croissant", "quantity": 1, "price_pence": 250},
        ],
    }


def test_a_saved_document_comes_back_the_same(db):
    save_document(db, order_as_document(db, 14))
    assert load_document(db, 14) == order_as_document(db, 14)
    assert load_document(db, 15) is None


def test_every_order_is_copied(db):
    assert copy_orders(db) == 27
    assert db.execute("SELECT count(*) FROM order_documents").fetchone() == (27,)


def test_json_functions_query_inside_the_documents(db):
    copy_orders(db)
    assert orders_containing(db, "Brownie") == [6, 8, 16, 23]
    (name,) = db.execute("SELECT body ->> '$.customer.name' FROM order_documents WHERE id = 8").fetchone()
    assert name == "Mia Wong"


def test_only_valid_json_can_be_stored(db):
    with pytest.raises(sqlite3.IntegrityError, match="CHECK constraint failed"):
        db.execute("INSERT INTO order_documents (id, body) VALUES (99, '{not json')")
