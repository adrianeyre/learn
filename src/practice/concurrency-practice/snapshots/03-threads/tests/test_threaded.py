import re

from kitchen import threaded


def test_threads_make_every_order_in_the_time_of_one(capsys):
    threaded.main()
    out = capsys.readouterr().out
    for number in range(1, 7):
        assert f"order {number}: " in out
    seconds = float(re.search(r"6 orders: ([\d.]+)s on the clock", out).group(1))
    assert seconds < 1.0  # one after another, it takes 1.8s
