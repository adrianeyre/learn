import random

import pytest

from cafe import llm
from cafe.assistant import FALLBACK, REFUSED, ask
from cafe.retry import MAX_SECONDS, backoff, with_retries
from practice_model import AuthenticationError, PracticeModel, RateLimitError, ServerError


def failing(*errors):
    """A call that raises each error in turn, then returns "ok"."""
    queue = list(errors)

    def call():
        if queue:
            raise queue.pop(0)
        return "ok"

    return call


def test_waits_grow_but_stay_under_the_cap():
    rng = random.Random(1)
    for attempt in range(1, 10):
        assert 0 <= backoff(attempt, rng) <= min(MAX_SECONDS, 0.5 * 2 ** (attempt - 1))


def test_retries_then_succeeds():
    waits = []
    assert with_retries(failing(ServerError("boom"), ServerError("boom")), sleep=waits.append) == "ok"
    assert len(waits) == 2


def test_uses_retry_after_when_given():
    waits = []
    with_retries(failing(RateLimitError("slow down", retry_after=2)), sleep=waits.append)
    assert waits == [2]


def test_never_retries_a_bad_key():
    waits = []
    with pytest.raises(AuthenticationError):
        with_retries(failing(AuthenticationError("bad key")), sleep=waits.append)
    assert waits == []


def test_gives_up_after_the_last_attempt():
    with pytest.raises(ServerError):
        with_retries(failing(*[ServerError("boom")] * 3), sleep=lambda s: None)


@pytest.fixture
def faults(monkeypatch):
    """Use a Practice Model that fails as listed, e.g. faults("429,ok"), without really waiting."""

    def use(spec):
        model = PracticeModel(faults=spec)
        monkeypatch.setattr(llm, "model", lambda: model)
        monkeypatch.setattr("cafe.retry.time.sleep", lambda seconds: None)

    return use


def test_the_assistant_retries_then_answers(faults):
    faults("429,500")
    assert ask("What time do you open?").text.startswith("We open at 7:30am")


def test_the_assistant_falls_back_when_retries_run_out(faults):
    faults("500,503,500")
    assert ask("What time do you open?").text == FALLBACK


def test_the_assistant_does_not_retry_a_bad_key(faults):
    faults("401,ok")
    assert ask("What time do you open?").text == FALLBACK


def test_a_refusal_is_not_an_answer(faults):
    faults("refusal")
    assert ask("What time do you open?").text == REFUSED
