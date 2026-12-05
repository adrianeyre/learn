"""Loyalty's SQL."""


class CardStore:
    def __init__(self, db):
        self.db = db

    def get(self, customer):
        row = self.db.execute("SELECT * FROM loyalty_cards WHERE customer = ?", (customer,)).fetchone()
        return dict(row) if row else None

    def save(self, customer, stamps, free_drinks):
        self.db.execute("INSERT OR REPLACE INTO loyalty_cards VALUES (?, ?, ?)", (customer, stamps, free_drinks))

    def already_stamped(self, order_id):
        return self.db.execute("SELECT 1 FROM stamped_orders WHERE order_id = ?", (order_id,)).fetchone() is not None

    def mark_stamped(self, order_id):
        self.db.execute("INSERT INTO stamped_orders VALUES (?)", (order_id,))

    def count_drinks(self, item_ids):
        """Only drinks earn stamps, so look up which items are drinks."""
        kinds = {row["id"]: row["kind"] for row in self.db.execute("SELECT id, kind FROM menu")}
        return sum(1 for item in item_ids if kinds.get(item) == "drink")
