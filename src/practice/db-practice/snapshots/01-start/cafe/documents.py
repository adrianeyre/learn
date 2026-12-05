"""The same orders kept as documents: one JSON text per order, in a SQLite JSON column (Lesson 10 writes these).

    python -m cafe.documents          copies every order in cafe.db into the table order_documents

An order as a document looks like this, with everything about it in one place:

    {"id": 1, "placed_at": "2026-04-13 08:05",
     "customer": {"name": "Priya Shah", "email": "priya@example.com"},
     "lines": [{"item": "Latte", "quantity": 1, "price_pence": 280},
               {"item": "Croissant", "quantity": 1, "price_pence": 250}]}
"""

import sys


def lesson_10():
    return NotImplementedError("Lesson 10 builds this: see README.md")


def order_as_document(conn, order_id):
    """The order, read from the café's tables, as one dict shaped like the document above."""
    raise lesson_10()


def save_document(conn, document):
    """Store the document in order_documents, under its "id", as JSON text."""
    raise lesson_10()


def copy_orders(conn):
    """Save every order as a document. Returns how many."""
    raise lesson_10()


def load_document(conn, order_id):
    """The stored document for `order_id`, as a dict (None if there isn't one)."""
    raise lesson_10()


def orders_containing(conn, item):
    """The ids of the stored documents with a line for `item`, in id order, found with SQLite's JSON functions."""
    raise lesson_10()


def main():
    from cafe.db import connect

    conn = connect()
    print(f"Copied {copy_orders(conn)} orders into order_documents.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
