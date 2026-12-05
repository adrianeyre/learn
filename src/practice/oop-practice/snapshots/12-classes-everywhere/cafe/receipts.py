"""The receipt the till prints."""

from cafe.formatting import Formatter, PriceFormatter, row
from cafe.orders import Order


class ReceiptPrinter:
    """Prints the receipt for an order."""

    def __init__(self, order: Order, formatter: Formatter | None = None) -> None:
        self._order = order
        self._formatter = formatter if formatter is not None else PriceFormatter()

    def get_order(self) -> Order:
        return self._order

    def set_order(self, order: Order) -> None:
        self._order = order

    def get_formatter(self) -> Formatter:
        return self._formatter

    def set_formatter(self, formatter: Formatter) -> None:
        self._formatter = formatter

    def print_receipt(self) -> str:
        """Return the receipt for the order."""
        order = self.get_order()
        formatter = self.get_formatter()
        lines = ["LEARN CAFE"]
        for item, quantity in order.lines():
            lines.append(row(f"{item.label()} x{quantity}", formatter.format(item.unit_price() * quantity)))
        lines.append(row("Total", formatter.format(order.total())))
        lines.append(row("VAT included", formatter.format(order.vat())))
        return "\n".join(lines)
