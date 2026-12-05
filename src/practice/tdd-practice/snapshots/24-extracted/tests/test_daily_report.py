from legacy.daily_report import summarise


def test_drinks_and_takings_add_up_every_sale():
    rows = [["08:02", "card-17", "1", "3.20"], ["08:15", "", "2", "5.40"]]

    day = summarise(rows)

    assert (day["drinks"], day["takings"]) == (3, 8.6)


def test_sales_without_a_card_are_not_loyalty_customers():
    rows = [["08:15", "", "2", "5.40"]]

    day = summarise(rows)

    assert (day["cards"], day["best"], day["most"]) == (0, "", 0)


def test_the_best_customer_bought_the_most_drinks():
    rows = [["08:02", "card-17", "1", "3.20"], ["08:31", "card-42", "3", "9.10"], ["09:05", "card-17", "1", "2.80"]]

    day = summarise(rows)

    assert (day["best"], day["most"]) == ("card-42", 3)
