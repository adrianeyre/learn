"""Orders. An Order holds its lines and knows how to work out its own total and VAT."""

from cafe.menu import Drink, Food, MenuItem, find_item


class Order:
    """What a customer is buying: menu items, and how many of each."""

    def __init__(self) -> None:
        # Private: only the Order's own methods use it. Each item, and how many of it.
        self._quantities: dict[MenuItem, int] = {}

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
        """Add some of a menu item to the order. Adding more of the same item adds to its line."""
        if quantity < 1:
            raise ValueError(f"{item.name}={quantity}: order at least 1")
        self._quantities[item] = self._quantities.get(item, 0) + quantity

    def lines(self) -> list[tuple[MenuItem, int]]:
        """Return each item in the order and how many of it, as a new list the caller can't use to change the order."""
        return list(self._quantities.items())

    def total(self) -> int:
        """Return the price of the whole order, in pence."""
        return sum(item.unit_price() * quantity for item, quantity in self.lines())

    def vat(self) -> int:
        """Return the VAT already included in the total, in pence. Gift cards have no VAT."""
        taxable = 0
        for item, quantity in self.lines():
            if type(item) == Drink:
                taxable += item.unit_price() * quantity
            elif type(item) == Food:
                taxable += item.unit_price() * quantity
            elif item.name == "gift-card":
                pass
        return round(taxable / 6)
