import pytest

from kitchen.rush import rush


def test_the_rush_counts_every_portion_of_milk():
    assert rush() == 20  # 40 to start with, and 4 baristas pour 5 lattes each


@pytest.mark.parametrize("run", range(50))
def test_the_rush_is_right_every_time(run):
    # One run passing proves little: a race can hide. So run the fixed code 50 times, with a pour short enough
    # to be quick but long enough to let other threads in, and expect the right count every time.
    assert rush(pour_seconds=0.001) == 20


def test_with_an_instant_pour_the_count_is_right_too():
    assert rush(pour_seconds=0) == 20
