from cafe import report


def reset_the_day():
    """Every test has to empty the day's running totals first, or it sees the last test's sales."""
    report.sold.clear()
    report.takings.clear()
    report.grand_total = 0


def test_recording_a_sale_adds_it_to_the_day():
    reset_the_day()
    report.record_sale("tea", 1, "", 220)
    report.record_sale("tea", 2, "", 440)
    assert report.sold == {"tea": 3}
    assert report.takings == {"tea": 660}
    assert report.grand_total == 660


def test_the_report_shows_the_total(capsys):
    reset_the_day()
    report.daily_report("data/sales.csv")
    printed = capsys.readouterr().out
    assert "Total                     £92.86" in printed
    assert "Best seller            croissant" in printed
