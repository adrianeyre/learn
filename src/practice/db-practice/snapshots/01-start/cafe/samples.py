"""Made-up customers and orders, the same every time (a fixed random seed), for `python -m cafe.build --big`.

They give the café enough rows for indexes to matter (Lesson 6): customers 9 to 2,008 are called "Customer 0009"
and so on, and their 100,000 orders are spread over 2025 and early 2026, before the sample data's real orders.
"""

import random
from datetime import datetime, timedelta

START = datetime(2025, 1, 1, 7, 0)
MINUTES = 466 * 24 * 60  # 1 January 2025 to 12 April 2026


def add_sample_orders(conn, customers=2_000, orders=100_000, seed=2026):
    """Add `customers` made-up customers and `orders` made-up orders, each with one to three order lines."""
    rng = random.Random(seed)
    first = conn.execute("SELECT max(id) FROM customers").fetchone()[0] + 1
    menu = conn.execute("SELECT id, price_pence FROM menu_items ORDER BY id").fetchall()
    order_id = conn.execute("SELECT max(id) FROM orders").fetchone()[0]
    people = range(first, first + customers)
    conn.execute("BEGIN")
    conn.executemany(
        "INSERT INTO customers (id, name, email) VALUES (?, ?, ?)",
        ((n, f"Customer {n:04}", f"customer{n:04}@example.com") for n in people),
    )
    order_rows, line_rows = [], []
    for _ in range(orders):
        order_id += 1
        placed_at = START + timedelta(minutes=rng.randrange(MINUTES))
        order_rows.append((order_id, rng.choice(people), placed_at.strftime("%Y-%m-%d %H:%M")))
        for item_id, price in rng.sample(menu, rng.randint(1, 3)):
            line_rows.append((order_id, item_id, rng.randint(1, 2), price))
    conn.executemany("INSERT INTO orders (id, customer_id, placed_at) VALUES (?, ?, ?)", order_rows)
    conn.executemany(
        "INSERT INTO order_lines (order_id, menu_item_id, quantity, price_pence) VALUES (?, ?, ?, ?)", line_rows
    )
    conn.execute("COMMIT")
