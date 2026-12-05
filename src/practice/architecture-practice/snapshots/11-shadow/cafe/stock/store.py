"""Stock's SQL. Stock has a database of its own, data/stock.db, which no other service touches."""


class StockStore:
    def __init__(self, db):
        self.db = db

    def already_counted(self, order_id):
        return self.db.execute("SELECT 1 FROM counted_orders WHERE order_id = ?", (order_id,)).fetchone() is not None

    def mark_counted(self, order_id):
        self.db.execute("INSERT INTO counted_orders VALUES (?)", (order_id,))

    def recipe(self, item):
        return [(row["ingredient"], row["amount"]) for row in self.db.execute("SELECT * FROM recipes WHERE item = ?", (item,))]

    def take(self, ingredient, amount):
        self.db.execute("UPDATE stock SET amount = amount - ? WHERE ingredient = ?", (amount, ingredient))

    def levels(self):
        return [dict(row) for row in self.db.execute("SELECT * FROM stock ORDER BY rowid")]
