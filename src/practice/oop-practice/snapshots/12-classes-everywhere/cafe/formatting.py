"""Formatting prices and lines for the receipt and the menu."""

from abc import ABC, abstractmethod

WIDTH = 24


class Formatter(ABC):
    """Anything that formats a price. One day there may be others."""

    @abstractmethod
    def format(self, pence: int) -> str:
        """Return the price as text."""


class PriceFormatter(Formatter):
    """Formats a price such as 890 as "£8.90"."""

    def __init__(self, symbol: str = "£") -> None:
        self._symbol = symbol

    def get_symbol(self) -> str:
        return self._symbol

    def set_symbol(self, symbol: str) -> None:
        self._symbol = symbol

    def format(self, pence: int) -> str:
        return f"{self.get_symbol()}{pence // 100}.{pence % 100:02d}"


def row(left: str, right: str) -> str:
    """Return one line: words on the left, a price on the right."""
    return left.ljust(WIDTH - len(right) - 1) + " " + right
