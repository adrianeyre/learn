from cafe.handmade.insertion_sort import insertion_sort
from cafe.samples import totals


def test_sorts_the_same_as_sorted():
    day = totals(500)
    assert insertion_sort(day) == sorted(day)


def test_leaves_the_original_alone():
    day = [450, 220, 320]
    assert insertion_sort(day) == [220, 320, 450]
    assert day == [450, 220, 320]


def test_sorts_by_a_key():
    drinks = [("Mocha", 350), ("Tea", 220), ("Latte", 320)]
    assert insertion_sort(drinks, key=lambda drink: drink[1]) == [("Tea", 220), ("Latte", 320), ("Mocha", 350)]


def test_is_stable_like_sorted():
    # Already in time order; sorting by price must keep 09:00 before 09:30 for the two £3.20 drinks.
    sold = [("09:00", "Latte", 320), ("09:10", "Tea", 220), ("09:30", "Flat White", 320), ("09:40", "Mocha", 350)]
    by_price = insertion_sort(sold, key=lambda sale: sale[2])
    assert by_price == sorted(sold, key=lambda sale: sale[2])
    assert [sale[0] for sale in by_price] == ["09:10", "09:00", "09:30", "09:40"]


def test_empty_and_single():
    assert insertion_sort([]) == []
    assert insertion_sort([320]) == [320]
