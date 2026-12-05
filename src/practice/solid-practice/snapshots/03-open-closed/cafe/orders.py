"""Takes an order from start to finish, using the parts that do each job."""

from cafe.discounts import ALL_DISCOUNTS
from cafe.menu import Menu
from cafe.pricing import PriceCalculator
from cafe.receipts import ReceiptPrinter, format_receipt


class OrderService:
    def __init__(self):
        self.menu = Menu()
        self.pricing = PriceCalculator(self.menu, ALL_DISCOUNTS)
        self.printer = ReceiptPrinter()

    def place_order(self, items, discount_code, payment):
        price = self.pricing.price(items, discount_code)
        result = payment.pay(price.total)
        if not result.approved:
            raise ValueError(f"payment declined: {result.message}")
        menu_items = [self.menu.find(item) for item in items]
        receipt = format_receipt(menu_items, price, discount_code, result.message)
        self.printer.print(receipt)
        return receipt
