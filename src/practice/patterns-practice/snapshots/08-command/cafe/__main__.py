"""A short shift at the till. Run it with: python -m cafe"""

from cafe.discounts import HappyHour
from cafe.kitchen import Kitchen
from cafe.money import format_price
from cafe.payments import AcmeCardReader
from cafe.screens import Screen
from cafe.till import Till
from vendor.acme_pay import AcmeTerminal


def main():
    till = Till(AcmeCardReader(AcmeTerminal()))
    kitchen = Kitchen()
    kitchen.subscribe(Screen("Counter screen"))
    kitchen.subscribe(Screen("Window screen"))

    order = till.new_order()
    for drink in (till.add_drink("latte", "oat-milk", "extra-shot"), till.add_drink("espresso")):
        print(f"Order {order.number}: {drink.description()}  {format_price(drink.cost())}")
    till.add_drink("tea")
    print(f"Undo: {till.undo().describe()}")
    till.set_discount(HappyHour())
    print(f"Total with {order.discount.name}: {format_price(order.total())}")
    print("Card payment approved" if till.pay() else "Card payment declined")
    kitchen.start(order)
    print(f"Order {order.number} is {order.status}")
    kitchen.finish(order)
    order.collect()
    print(f"Order {order.number} is {order.status}")


main()
