from cafe.menu import Drink, Food
from cafe.orders import Order
from cafe.formatting import format_price
from cafe.receipts import receipt


def test_formats_pence_as_pounds():
    assert format_price(890) == "£8.90"
    assert format_price(5) == "£0.05"


def test_prints_a_receipt():
    assert receipt(Order.from_words(["latte=2", "scone"])) == "\n".join(
        [
            "LEARN CAFE",
            "Latte x2           £6.40",
            "Scone x1           £2.50",
            "Total              £8.90",
            "VAT included       £1.48",
        ]
    )


def test_a_gift_card_has_its_own_label():
    assert "Gift card x1      £10.00" in receipt(Order.from_words(["gift-card"]))


def test_a_receipt_uses_each_item_s_own_label_and_price():
    order = Order()
    order.add(Drink("latte", 320, size="large"))
    order.add(Food("scone", 250, day_old=True), 2)
    assert receipt(order).splitlines()[1:3] == ["Large latte x1     £3.70", "Scone (day-old) x2 £2.50"]
