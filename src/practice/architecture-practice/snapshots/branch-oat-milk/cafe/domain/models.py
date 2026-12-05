"""The café's rules, in plain Python. No web, no database."""

from dataclasses import dataclass
from decimal import Decimal

STAMPS_FOR_A_FREE_DRINK = 8
OAT_MILK_PENCE = 30


def pence(price):
    """'3.20' -> 320"""
    return int(Decimal(price) * 100)


def money(pence):
    """320 -> '£3.20'"""
    return f"£{pence // 100}.{pence % 100:02d}"


@dataclass
class MenuItem:
    id: str
    name: str
    price_pence: int
    kind: str
    recipe: dict

    @property
    def is_drink(self):
        return self.kind == "drink"


@dataclass
class Order:
    customer: str
    items: list
    milk: str = "dairy"
    id: int | None = None

    @property
    def total_pence(self):
        extra = OAT_MILK_PENCE if self.milk == "oat" else 0
        return sum(item.price_pence + (extra if item.recipe["milk_ml"] else 0) for item in self.items)

    @property
    def drinks(self):
        return sum(1 for item in self.items if item.is_drink)


@dataclass
class LoyaltyCard:
    customer: str
    stamps: int = 0
    free_drinks: int = 0

    def add_stamps(self, count):
        self.stamps += count
        self.free_drinks += self.stamps // STAMPS_FOR_A_FREE_DRINK
        self.stamps %= STAMPS_FOR_A_FREE_DRINK


@dataclass
class StockLevel:
    ingredient: str
    amount: int
    reorder_below: int

    @property
    def needs_reordering(self):
        return self.amount < self.reorder_below
