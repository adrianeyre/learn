"""Supplies' SQL."""


class StockStore:
    def __init__(self, db):
        self.db = db

    def recipe(self, item):
        return [(row["ingredient"], row["amount"]) for row in self.db.execute("SELECT * FROM recipes WHERE item = ?", (item,))]

    def take(self, ingredient, amount):
        self.db.execute("UPDATE stock SET amount = amount - ? WHERE ingredient = ?", (amount, ingredient))

    def levels(self):
        return [dict(row) for row in self.db.execute("SELECT * FROM stock ORDER BY rowid")]
