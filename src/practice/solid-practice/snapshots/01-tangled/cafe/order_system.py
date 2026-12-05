"""The Learn Café till: one class that does everything."""

from cafe.money import pounds

RECEIPT_FILE = "receipts.txt"


class OrderSystem:
    """Checks the menu, works out the price and discount, takes payment and prints the receipt."""

    def __init__(self):
        self.menu = {
            "coffee": ("drink", 250),
            "tea": ("drink", 200),
            "latte": ("drink", 320),
            "flat-white": ("drink", 290),
            "toast": ("food", 150),
            "scone": ("food", 220),
        }

    def place_order(self, items, discount_code, payment):
        # Check every item is on the menu.
        for item in items:
            if item not in self.menu:
                raise ValueError(f"{item} is not on the menu")

        # Work out the price, with any discount.
        subtotal = sum(self.menu[item][1] for item in items)
        if discount_code is None:
            discount = 0
        elif discount_code == "STAFF":
            discount = subtotal * 20 // 100
        elif discount_code == "HAPPYHOUR":
            drinks = [item for item in items if self.menu[item][0] == "drink"]
            discount = 50 * len(drinks)
        else:
            raise ValueError(f"{discount_code} is not a discount code")
        total = subtotal - discount

        # Take payment.
        result = payment.pay(total)
        if not result.approved:
            raise ValueError(f"payment declined: {result.message}")

        # Write the receipt, save it and print it.
        lines = ["Learn Café"]
        for item in items:
            lines.append(f"{item:<20}{pounds(self.menu[item][1]):>8}")
        if discount:
            lines.append(f"{'Subtotal':<20}{pounds(subtotal):>8}")
            lines.append(f"{discount_code + ' discount':<20}{'-' + pounds(discount):>8}")
        lines.append(f"{'Total':<20}{pounds(total):>8}")
        lines.append(result.message)
        receipt = "\n".join(lines)
        with open(RECEIPT_FILE, "a", encoding="utf-8") as file:
            file.write(receipt + "\n\n")
        print(receipt)
        return receipt
