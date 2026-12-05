from cafe.app import Cafe
from cafe.supplies import Quantity


def test_an_order_at_the_counter_updates_loyalty_and_supplies():
    cafe = Cafe()

    cafe.place_order("C42", ["latte", "croissant"])

    assert cafe.loyalty.card("C42").stamps == 1
    assert cafe.stockroom.purchase_orders == [{"ingredient": "croissant", "amount": Quantity(12, "pieces")}]
