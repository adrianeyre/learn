"""The stock count: how many of each menu item the café has left.

sell() is what a till runs when it sells something from the counter. Two tills can run it at the same moment,
each with its own connection to the database (Lesson 8).
"""


class OutOfStock(Exception):
    """There aren't enough left to sell."""


def on_hand(conn, item):
    """How many of `item` (a menu item's name) are left."""
    row = conn.execute(
        "SELECT on_hand FROM stock JOIN menu_items ON menu_items.id = stock.menu_item_id WHERE name = ?", (item,)
    ).fetchone()
    if row is None:
        raise KeyError(item)
    return row[0]


def sell(conn, item, quantity=1):
    """Take `quantity` of `item` off the stock, in one atomic UPDATE.

    The database does the sum itself (on_hand - quantity) on the count as it is at that moment, so a sale at the
    other till between "read" and "write" can't be lost: there is no gap between them. The WHERE only matches if
    there are enough left, so no row changing means the café has run out.
    """
    cursor = conn.execute(
        "UPDATE stock SET on_hand = on_hand - :quantity"
        " WHERE menu_item_id = (SELECT id FROM menu_items WHERE name = :item) AND on_hand >= :quantity",
        {"item": item, "quantity": quantity},
    )
    if cursor.rowcount == 0:
        raise OutOfStock(f"only {on_hand(conn, item)} {item} left")
