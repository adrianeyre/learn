import pytest

from kitchen.rush import rush


@pytest.mark.xfail(strict=True, reason="a lost update: two baristas read the same count (fixed in Lesson 4)")
def test_the_rush_counts_every_portion_of_milk():
    assert rush() == 20  # 40 to start with, and 4 baristas pour 5 lattes each


def test_with_an_instant_pour_the_race_hides():
    # Nothing lets another thread in between reading and writing the count, so this passes. The bug is still
    # there: it just doesn't show, which is what makes race conditions so hard to find.
    assert rush(pour_seconds=0) == 20
