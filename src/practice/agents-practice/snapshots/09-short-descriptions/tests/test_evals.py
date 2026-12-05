"""The café's answer checks."""

from cafe import evals


def test_every_answer_check_passes():
    assert evals.run_all(show=lambda _: None) == 0
