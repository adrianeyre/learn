from cafe.app import Cafe


def test_an_order_at_the_counter_updates_loyalty_and_supplies():
    cafe = Cafe()

    cafe.place_order("C42", ["latte", "croissant"])

    assert cafe.loyalty.card("C42").stamps == 1
    assert [str(purchase_order) for purchase_order in cafe.stockroom.purchase_orders] == ["2 × box of 12 croissants"]
