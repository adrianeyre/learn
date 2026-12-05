import time

from kitchen.timer import stopwatch


def test_waiting_is_on_the_clock_but_isnt_work(capsys):
    with stopwatch("a nap"):
        time.sleep(0.12)
    assert capsys.readouterr().out == "a nap: 0.1s on the clock, 0.0s of it working\n"
