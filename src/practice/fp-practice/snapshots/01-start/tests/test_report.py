from cafe import report


def reset_the_day():
    """Every test has to empty the day's running totals first, or it sees the last test's sales."""
    report.sold.clear()
    report.takings.clear()
    report.grand_total = 0


def test_two_lattes_cost_640():
    reset_the_day()
    assert report.price_line("latte", 2, "") == 640
    assert report.grand_total == 640


def test_staff_get_25_percent_off():
    reset_the_day()
    assert report.price_line("toastie", 2, "STAFF") == 720


def test_students_get_10_percent_off():
    reset_the_day()
    assert report.price_line("latte", 2, "STUDENT") == 576


def test_two_for_one_charges_for_every_other_item():
    reset_the_day()
    assert report.price_line("scone", 3, "TWOFORONE") == 500


def test_pricing_a_line_adds_it_to_the_day():
    reset_the_day()
    report.price_line("tea", 1, "")
    report.price_line("tea", 2, "")
    assert report.sold == {"tea": 3}
    assert report.takings == {"tea": 660}


def test_the_report_shows_the_total(capsys):
    reset_the_day()
    report.daily_report("data/sales.csv")
    printed = capsys.readouterr().out
    assert "Total                     £92.86" in printed
    assert "Best seller            croissant" in printed
