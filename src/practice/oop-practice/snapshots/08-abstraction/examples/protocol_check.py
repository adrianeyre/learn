"""Lesson 7: mypy checks that something fits the Sellable Protocol, without running the code.

Check it from the top of the repository: mypy examples/protocol_check.py
Then run it, to see what happens without mypy: python -m examples.protocol_check
"""

from cafe.orders import Order


class Biscuit:
    """A biscuit for the counter jar. Someone forgot vat_in."""

    def label(self) -> str:
        return "Biscuit"

    def unit_price(self) -> int:
        return 80


order = Order()
order.add(Biscuit())
print("Total:", order.total())
print("VAT:", order.vat())
