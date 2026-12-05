"""Ordering's SQL."""


class MenuStore:
    def __init__(self, db):
        self.db = db

    def all(self):
        return [dict(row) for row in self.db.execute("SELECT * FROM menu ORDER BY rowid")]

    def get(self, item_id):
        row = self.db.execute("SELECT * FROM menu WHERE id = ?", (item_id,)).fetchone()
        return dict(row) if row else None

    def save(self, item_id, name, price_pence, kind):
        self.db.execute(
            "INSERT INTO menu VALUES (?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET name = excluded.name, "
            "price_pence = excluded.price_pence, kind = excluded.kind",
            (item_id, name, price_pence, kind),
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
