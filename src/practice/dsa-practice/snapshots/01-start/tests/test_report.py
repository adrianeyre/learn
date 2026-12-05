from cafe.orders import Order
from cafe.report import daily_report
from cafe.samples import orders


def test_a_small_day():
    day = [
        Order(1, "Sam", ("Latte", "Croissant")),
        Order(2, "Priya", ("Tea", "Latte")),
        Order(3, "Sam", ("Brownie",)),
        Order(4, "Alex", ("Croissant", "Latte")),
    ]
    assert daily_report(day) == {
        "orders": 4,
        "customers": 3,
        "best_sellers": [("Latte", 3), ("Croissant", 2), ("Tea", 1)],
    }


def test_a_busy_day():
    report = daily_report(orders(2000))
    assert report["orders"] == 2000
    assert report["customers"] == 853
    assert report["best_sellers"] == [("Green Tea", 209), ("Orange Juice", 205), ("Cinnamon Bun", 204)]
