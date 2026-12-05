from cafe.reports import best_selling_drink, menu, never_ordered, orders_per_customer, takings_by_day


def test_the_food_menu_comes_cheapest_first(db):
    assert menu(db, "food") == [("Croissant", 250), ("Blueberry Muffin", 275), ("Brownie", 300), ("Cheese Toastie", 450)]


def test_items_at_the_same_price_come_in_name_order(db):
    assert menu(db, "drink")[:2] == [("Espresso", 220), ("Peppermint Tea", 220)]


def test_the_best_selling_drink_this_week(db):
    assert best_selling_drink(db, "2026-04-20") == ("Latte", 9)


def test_the_best_selling_drink_last_week_was_different(db):
    assert best_selling_drink(db, "2026-04-13") == ("Cappuccino", 5)


def test_takings_for_each_day_of_the_week(db):
    assert takings_by_day(db, "2026-04-20") == [
        ("2026-04-20", 2290),
        ("2026-04-21", 1135),
        ("2026-04-22", 1380),
        ("2026-04-23", 970),
        ("2026-04-24", 1450),
        ("2026-04-25", 1895),
        ("2026-04-26", 1080),
    ]


def test_every_customer_is_counted_even_with_no_orders(db):
    assert orders_per_customer(db) == [
        ("Priya Shah", 5),
        ("Alex Morgan", 4),
        ("Chris Patel", 4),
        ("Jo Taylor", 4),
        ("Sam Lee", 4),
        ("Mia Wong", 3),
        ("Tom Hughes", 3),
        ("Zara Khan", 0),
    ]


def test_the_menu_items_nobody_has_ordered(db):
    assert never_ordered(db) == ["Peppermint Tea"]
