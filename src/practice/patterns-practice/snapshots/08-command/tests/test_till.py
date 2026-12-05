from cafe.discounts import HappyHour, NoDiscount, Staff
from cafe.payments import HouseCardReader
from cafe.till import Till


def till_with_order():
    till = Till(HouseCardReader())
    till.new_order()
    return till


def test_orders_are_numbered_in_turn():
    till = Till(HouseCardReader())
    assert till.new_order().number == 1
    assert till.new_order().number == 2


def test_drinks_are_added_with_their_add_ons():
    till = till_with_order()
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


def test_undo_takes_off_the_last_drink():
    till = till_with_order()
    till.add_drink("latte")
    till.add_drink("tea")

    undone = till.undo()

    assert undone.describe() == "add Tea"
    assert [drink.description() for drink in till.order.drinks] == ["Latte"]


def test_undo_puts_the_previous_discount_back():
    till = till_with_order()
    till.add_drink("latte")
    till.set_discount(HappyHour())

    till.undo()

    assert isinstance(till.order.discount, NoDiscount)
    assert till.order.total() == 320


def test_undo_works_back_through_every_press():
    till = till_with_order()
    till.add_drink("latte")
    till.set_discount(Staff())
    till.add_drink("tea")

    till.undo()
    till.undo()
    till.undo()

    assert till.order.drinks == []
    assert till.undo() is None


def test_the_history_lists_each_press_in_turn():
    till = till_with_order()
    till.add_drink("latte", "oat-milk")
    till.set_discount(HappyHour())
    assert [command.describe() for command in till.history] == [
        "add Latte, oat milk",
        "set discount to happy hour",
    ]
