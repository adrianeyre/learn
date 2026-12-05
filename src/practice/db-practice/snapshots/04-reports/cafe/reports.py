"""Questions the café asks of its data, each answered by one SQL query (Lesson 4 writes them).

A week is the seven days from `week_starting` (a Monday, as 'YYYY-MM-DD'). The sample data has two weeks of orders:
the weeks starting '2026-04-13' and '2026-04-20'.
"""

# The orders placed in the week: on or after its Monday, and before the next Monday.
IN_THE_WEEK = "orders.placed_at >= :monday AND orders.placed_at < date(:monday, '+7 days')"


def menu(conn, category):
    """[(name, price_pence), ...] for one category ('drink' or 'food'), cheapest first, then by name."""
    return conn.execute(
        "SELECT name, price_pence FROM menu_items WHERE category = ? ORDER BY price_pence, name", (category,)
    ).fetchall()


def best_selling_drink(conn, week_starting):
    """(name, cups) of the drink with the most cups sold that week."""
    return conn.execute(
        f"""
        SELECT menu_items.name, sum(order_lines.quantity) AS cups
        FROM orders
        JOIN order_lines ON order_lines.order_id = orders.id
        JOIN menu_items ON menu_items.id = order_lines.menu_item_id
        WHERE menu_items.category = 'drink' AND {IN_THE_WEEK}
        GROUP BY menu_items.name
        ORDER BY cups DESC, menu_items.name
        LIMIT 1
        """,
        {"monday": week_starting},
    ).fetchone()


def takings_by_day(conn, week_starting):
    """[('YYYY-MM-DD', pence), ...]: the money taken on each day of the week that had orders, in date order."""
    return conn.execute(
        f"""
        SELECT date(orders.placed_at) AS day, sum(order_lines.quantity * order_lines.price_pence)
        FROM orders
        JOIN order_lines ON order_lines.order_id = orders.id
        WHERE {IN_THE_WEEK}
        GROUP BY day
        ORDER BY day
        """,
        {"monday": week_starting},
    ).fetchall()


def orders_per_customer(conn):
    """[(name, orders), ...] for every customer, even those with no orders yet: most orders first, then by name."""
    return conn.execute(
        """
        SELECT customers.name, count(orders.id) AS placed
        FROM customers
        LEFT JOIN orders ON orders.customer_id = customers.id
        GROUP BY customers.id
        ORDER BY placed DESC, customers.name
        """
    ).fetchall()


def never_ordered(conn):
    """The names of menu items that are on no order at all, in name order."""
    rows = conn.execute(
        """
        SELECT menu_items.name
        FROM menu_items
        LEFT JOIN order_lines ON order_lines.menu_item_id = menu_items.id
        WHERE order_lines.order_id IS NULL
        ORDER BY menu_items.name
        """
    )
    return [name for (name,) in rows]
