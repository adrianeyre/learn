"""Money, shared by every module: prices are whole pence, shown as pounds."""

from decimal import Decimal


def pence(price):
    """'3.20' -> 320"""
    return int(Decimal(price) * 100)


def money(pence):
    """320 -> '£3.20'"""
    return f"£{pence // 100}.{pence % 100:02d}"
