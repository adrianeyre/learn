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
    """Take `quantity` of `item` off the stock: read how many are left, then write the new count."""
    left = on_hand(conn, item)
    if left < quantity:
        raise OutOfStock(f"only {left} {item} left")
    conn.execute(
        "UPDATE stock SET on_hand = ? WHERE menu_item_id = (SELECT id FROM menu_items WHERE name = ?)",
        (left - quantity, item),
    )
