from cafe.menu import Drink, Food
from cafe.orders import Order
from cafe.formatting import PriceFormatter
from cafe.receipts import ReceiptPrinter


def test_formats_pence_as_pounds():
    assert PriceFormatter().format(890) == "£8.90"
    assert PriceFormatter().format(5) == "£0.05"


def test_prints_a_receipt():
    assert ReceiptPrinter(Order.from_words(["latte=2", "scone"])).print_receipt() == "\n".join(
        [
            "LEARN CAFE",
            "Latte x2           £6.40",
            "Scone x1           £2.50",
            "Total              £8.90",
            "VAT included       £1.48",
        ]
    )


def test_a_gift_card_has_its_own_label():
    assert "Gift card x1      £10.00" in ReceiptPrinter(Order.from_words(["gift-card"])).print_receipt()


def test_a_receipt_uses_each_item_s_own_label_and_price():
    order = Order()
    order.add(Drink("latte", 320, size="large"))
    order.add(Food("scone", 250, day_old=True), 2)
    assert ReceiptPrinter(order).print_receipt().splitlines()[1:3] == ["Large latte x1     £3.70", "Scone (day-old) x2 £2.50"]
