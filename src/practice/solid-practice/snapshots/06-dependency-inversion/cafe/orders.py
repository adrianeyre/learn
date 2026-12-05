"""Takes an order from start to finish, using the parts it is given."""

from cafe.receipts import format_receipt


class OrderService:
    def __init__(self, menu, pricing, printer):
        self.menu = menu
        self.pricing = pricing
        self.printer = printer

    def place_order(self, items, discount_code, payment):
        price = self.pricing.price(items, discount_code)
        result = payment.pay(price.total)
        if not result.approved:
            raise ValueError(f"payment declined: {result.message}")
        menu_items = [self.menu.find(item) for item in items]
        receipt = format_receipt(menu_items, price, discount_code, result.message)
        self.printer.print(receipt)
        return receipt
