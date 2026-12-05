"""Ordering's SQL."""


class MenuStore:
    def __init__(self, db):
        self.db = db

    def all(self):
        return [dict(row) for row in self.db.execute("SELECT * FROM menu ORDER BY rowid")]

    def get(self, item_id):
        row = self.db.execute("SELECT * FROM menu WHERE id = ?", (item_id,)).fetchone()
        return dict(row) if row else None

    def save(self, item_id, name, price_pence, category):
        self.db.execute(
            "INSERT INTO menu VALUES (?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET name = excluded.name, "
            "price_pence = excluded.price_pence, category = excluded.category",
            (item_id, name, price_pence, category),
        )


class OrderStore:
    def __init__(self, db):
        self.db = db

    def add(self, customer, item_ids, total_pence):
        cursor = self.db.execute(
            "INSERT INTO orders (customer, items, total_pence) VALUES (?, ?, ?)", (customer, ",".join(item_ids), total_pence)
        )
        return cursor.lastrowid

    def get(self, order_id):
        row = self.db.execute("SELECT * FROM orders WHERE id = ?", (order_id,)).fetchone()
        return {**dict(row), "items": row["items"].split(",")} if row else None

    def add_pending_stamps(self, order_id, customer, item_ids):
        self.db.execute("INSERT INTO pending_stamps VALUES (?, ?, ?)", (order_id, customer, ",".join(item_ids)))

    def pending_stamps(self):
        rows = self.db.execute("SELECT * FROM pending_stamps ORDER BY order_id")
        return [{**dict(row), "items": row["items"].split(",")} for row in rows]

    def remove_pending_stamps(self, order_id):
        self.db.execute("DELETE FROM pending_stamps WHERE order_id = ?", (order_id,))
