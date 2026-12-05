from kitchen import sales


def test_threads_add_up_the_same_totals():
    assert sales.with_threads(sales=1000) == sales.one_after_another(sales=1000)
