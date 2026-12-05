from cafe.discounts import Staff
from cafe.payments import HouseCardReader
from cafe.till import Till


def test_orders_are_numbered_in_turn():
    till = Till(HouseCardReader())
    assert till.new_order().number == 1
    assert till.new_order().number == 2


def test_drinks_are_added_with_their_add_ons():
    till = Till(HouseCardReader())
    till.new_order()
    drink = till.add_drink("latte", "oat-milk", "extra-shot")
    assert drink.description() == "Latte, oat milk, extra shot"
    assert till.order.total() == 420


def test_paying_charges_the_total_to_the_card():
    reader = HouseCardReader()
    till = Till(reader)
    till.new_order()
    till.add_drink("tea")
    till.set_discount(Staff())
    assert till.pay() is True
    assert reader.charges == [100]
