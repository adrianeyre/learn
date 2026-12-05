"""Placing orders and looking them up.

    python -m cafe.orders 1 Latte=2 Croissant=1      customer 1 orders 2 Lattes and a Croissant, in cafe.db

Placing an order takes several steps: add the order, then for each item add an order line and take it off the
stock. If the café runs out of something half-way, the CHECK (on_hand >= 0) on the stock table stops that step.
"""

import argparse
import sqlite3
import sys
from datetime import datetime

from cafe.db import DEFAULT_PATH, connect

# A customer's orders, newest first (Lesson 6 makes this fast).
ORDERS_FOR_CUSTOMER = "SELECT id, placed_at FROM orders WHERE customer_id = ? ORDER BY placed_at DESC"


class UnknownItem(ValueError):
    """The item isn't on the menu."""


def orders_for_customer(conn, customer_id):
    """[(order id, placed_at), ...] for one customer, newest first."""
    return conn.execute(ORDERS_FOR_CUSTOMER, (customer_id,)).fetchall()


def order_total(conn, order_id):
    """What the order cost, in pence."""
    (total,) = conn.execute(
        "SELECT coalesce(sum(quantity * price_pence), 0) FROM order_lines WHERE order_id = ?", (order_id,)
    ).fetchone()
    return total


def place_order(conn, customer_id, items, placed_at=None):
    """Add an order for `items` ({"Latte": 2, ...}) and take them off the stock. Returns the new order's id.

    Every step happens inside one transaction: either all of them are kept (COMMIT), or, if any step fails,
    none of them are (ROLLBACK). The café never has half an order.
    """
    placed_at = placed_at or datetime.now().strftime("%Y-%m-%d %H:%M")
    conn.execute("BEGIN")
    try:
        cursor = conn.execute("INSERT INTO orders (customer_id, placed_at) VALUES (?, ?)", (customer_id, placed_at))
        order_id = cursor.lastrowid
        for name, quantity in items.items():
            row = conn.execute("SELECT id, price_pence FROM menu_items WHERE name = ?", (name,)).fetchone()
            if row is None:
                raise UnknownItem(f"{name!r} is not on the menu")
            item_id, price = row
            conn.execute(
                "INSERT INTO order_lines (order_id, menu_item_id, quantity, price_pence) VALUES (?, ?, ?, ?)",
                (order_id, item_id, quantity, price),
            )
            conn.execute("UPDATE stock SET on_hand = on_hand - ? WHERE menu_item_id = ?", (quantity, item_id))
    except BaseException:
        conn.execute("ROLLBACK")
        raise
    conn.execute("COMMIT")
    return order_id


def main(argv=None):
    parser = argparse.ArgumentParser(prog="python -m cafe.orders", description="Place an order.")
    parser.add_argument("customer_id", type=int)
    parser.add_argument("items", nargs="+", metavar="ITEM=QUANTITY", help="such as Latte=2 or 'Flat White=1'")
    parser.add_argument("--db", default=DEFAULT_PATH, help="the database (default: cafe.db)")
    parser.add_argument("--at", help="when, as 'YYYY-MM-DD HH:MM' (default: now)")
    args = parser.parse_args(argv)
    items = {}
    for text in args.items:
        name, _, quantity = text.rpartition("=")
        items[name] = int(quantity)
    conn = connect(args.db)
    try:
        order_id = place_order(conn, args.customer_id, items, args.at)
    except (sqlite3.Error, UnknownItem) as error:
        print(f"Could not place the order: {error}", file=sys.stderr)
        return 1
    print(f"Placed order {order_id}: {order_total(conn, order_id)} pence.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
