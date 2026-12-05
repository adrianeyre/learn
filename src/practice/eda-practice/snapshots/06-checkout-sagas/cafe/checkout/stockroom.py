class StockRoom:
    """Reserves food for an order. Anything in sold_out has none left."""

    def __init__(self, sold_out=()):
        self.sold_out = set(sold_out)

    def reserve(self, order_id, items):
        """Returns the first item that has run out, or None if everything was reserved."""
        for item in items:
            if item in self.sold_out:
                print(f"stock: no {item} left for order {order_id}")
                return item
        print(f"stock: reserved {', '.join(items)} for order {order_id}")
        return None
