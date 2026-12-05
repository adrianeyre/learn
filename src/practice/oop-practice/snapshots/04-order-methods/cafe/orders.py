"""Orders. An Order holds its lines and knows how to work out its own total and VAT."""

from cafe.menu import MenuItem, find_item


class Order:
    """What a customer is buying: menu items, and how many of each."""

    def __init__(self) -> None:
        self.lines: list[tuple[MenuItem, int]] = []

    @classmethod
    def from_words(cls, words: list[str]) -> "Order":
        """Make an order from words such as ["latte=2", "scone"]."""
        order = cls()
        for word in words:
            name, quantity = cls.parse_word(word)
            order.add(find_item(name), quantity)
        return order

    @staticmethod
    def parse_word(word: str) -> tuple[str, int]:
        """Split a word such as "latte=2" into a name and a quantity: ("latte", 2)."""
        name, _, quantity = word.partition("=")
        return name, int(quantity or 1)

    def add(self, item: MenuItem, quantity: int = 1) -> None:
        """Add some of a menu item to the order."""
        self.lines.append((item, quantity))

    def total(self) -> int:
        """Return the price of the whole order, in pence."""
        return sum(item.price * quantity for item, quantity in self.lines)

    def vat(self) -> int:
        """Return the VAT already included in the total, in pence. Gift cards have no VAT."""
        taxable = 0
        for item, quantity in self.lines:
            if item.kind == "drink":
                taxable += item.price * quantity
            elif item.kind == "food":
                taxable += item.price * quantity
            elif item.kind == "gift card":
                pass
        return round(taxable / 6)
