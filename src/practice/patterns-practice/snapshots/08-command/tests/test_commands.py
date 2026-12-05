from cafe.commands import AddDrink, SetDiscount
from cafe.discounts import NoDiscount, Staff
from cafe.drinks import Latte
from cafe.orders import Order


def test_add_drink_adds_then_takes_away():
    order, latte = Order(1), Latte()
    command = AddDrink(order, latte)

    command.execute()
    assert order.drinks == [latte]
    command.undo()
    assert order.drinks == []


def test_set_discount_remembers_the_discount_it_replaced():
    order = Order(1)
    command = SetDiscount(order, Staff())

    command.execute()
    assert isinstance(order.discount, Staff)
    command.undo()
    assert isinstance(order.discount, NoDiscount)
