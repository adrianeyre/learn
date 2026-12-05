from kitchen import sales


def test_threads_and_processes_add_up_the_same_totals():
    one_after_another = sales.one_after_another(sales=1000)
    assert sales.with_threads(sales=1000) == one_after_another
    assert sales.with_processes(sales=1000) == one_after_another
