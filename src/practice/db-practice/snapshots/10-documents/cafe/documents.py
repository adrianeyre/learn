"""The same orders kept as documents: one JSON text per order, in a SQLite JSON column (Lesson 10 writes these).

    python -m cafe.documents          copies every order in cafe.db into the table order_documents

An order as a document looks like this, with everything about it in one place:

    {"id": 1, "placed_at": "2026-04-13 08:05",
     "customer": {"name": "Priya Shah", "email": "priya@example.com"},
     "lines": [{"item": "Latte", "quantity": 1, "price_pence": 280},
               {"item": "Croissant", "quantity": 1, "price_pence": 250}]}
"""

import json
import sys


def order_as_document(conn, order_id):
    """The order, read from the café's tables, as one dict shaped like the document above."""
    order = conn.execute(
        "SELECT orders.id, orders.placed_at, customers.name, customers.email"
        " FROM orders JOIN customers ON customers.id = orders.customer_id WHERE orders.id = ?",
        (order_id,),
    ).fetchone()
    if order is None:
        return None
    lines = conn.execute(
        "SELECT menu_items.name, order_lines.quantity, order_lines.price_pence"
        " FROM order_lines JOIN menu_items ON menu_items.id = order_lines.menu_item_id"
        " WHERE order_lines.order_id = ? ORDER BY menu_items.id",
        (order_id,),
    ).fetchall()
    return {
        "id": order[0],
        "placed_at": order[1],
        "customer": {"name": order[2], "email": order[3]},
        "lines": [{"item": item, "quantity": quantity, "price_pence": price} for item, quantity, price in lines],
    }


def save_document(conn, document):
    """Store the document in order_documents, under its "id", as JSON text."""
    conn.execute(
        "INSERT OR REPLACE INTO order_documents (id, body) VALUES (?, ?)", (document["id"], json.dumps(document))
    )


def copy_orders(conn):
    """Save every order as a document. Returns how many."""
    ids = [order_id for (order_id,) in conn.execute("SELECT id FROM orders ORDER BY id")]
    conn.execute("BEGIN")
    try:
        for order_id in ids:
            save_document(conn, order_as_document(conn, order_id))
    except BaseException:
        conn.execute("ROLLBACK")
        raise
    conn.execute("COMMIT")
    return len(ids)


def load_document(conn, order_id):
    """The stored document for `order_id`, as a dict (None if there isn't one)."""
    row = conn.execute("SELECT body FROM order_documents WHERE id = ?", (order_id,)).fetchone()
    return None if row is None else json.loads(row[0])


def orders_containing(conn, item):
    """The ids of the stored documents with a line for `item`, in id order, found with SQLite's JSON functions."""
    rows = conn.execute(
        "SELECT DISTINCT order_documents.id"
        " FROM order_documents, json_each(order_documents.body, '$.lines') AS line"
        " WHERE line.value ->> '$.item' = ?"
        " ORDER BY order_documents.id",
        (item,),
    )
    return [order_id for (order_id,) in rows]


def main():
    from cafe.db import connect

    conn = connect()
    print(f"Copied {copy_orders(conn)} orders into order_documents.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
