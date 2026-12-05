"""Each repository reads and writes one table, and hands back plain rows (dictionaries)."""

INGREDIENTS = ("milk_ml", "coffee_g", "croissants")


class MenuRepository:
    def __init__(self, db):
        self.db = db

    def all(self):
        return [dict(row) for row in self.db.execute("SELECT * FROM menu ORDER BY rowid")]

    def get(self, item_id):
        row = self.db.execute("SELECT * FROM menu WHERE id = ?", (item_id,)).fetchone()
        return dict(row) if row else None

    def save(self, item_id, name, price_pence, kind):
        self.db.execute(
            "INSERT INTO menu VALUES (?, ?, ?, ?, 0, 0, 0) ON CONFLICT(id) DO UPDATE SET name = excluded.name, "
            "price_pence = excluded.price_pence, kind = excluded.kind",
            (item_id, name, price_pence, kind),
        )


class OrderRepository:
    def __init__(self, db):
        self.db = db

    def add(self, customer, item_ids, total_pence, milk):
        cursor = self.db.execute(
            "INSERT INTO orders (customer, items, total_pence, milk) VALUES (?, ?, ?, ?)",
            (customer, ",".join(item_ids), total_pence, milk),
        )
        return cursor.lastrowid

    def get(self, order_id):
        row = self.db.execute("SELECT * FROM orders WHERE id = ?", (order_id,)).fetchone()
        return {**dict(row), "items": row["items"].split(",")} if row else None


class LoyaltyRepository:
    def __init__(self, db):
        self.db = db

    def get(self, customer):
        row = self.db.execute("SELECT * FROM loyalty_cards WHERE customer = ?", (customer,)).fetchone()
        return dict(row) if row else None

    def save(self, customer, stamps, free_drinks):
        self.db.execute("INSERT OR REPLACE INTO loyalty_cards VALUES (?, ?, ?)", (customer, stamps, free_drinks))


class StockRepository:
    def __init__(self, db):
        self.db = db

    def all(self):
        return [dict(row) for row in self.db.execute("SELECT * FROM stock ORDER BY rowid")]

    def take(self, ingredient, amount):
        self.db.execute("UPDATE stock SET amount = amount - ? WHERE ingredient = ?", (amount, ingredient))
