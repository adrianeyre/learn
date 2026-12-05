"""The Practice Model gives the same answer every time, in the same shape as a real chat API."""

import pytest

from practice_model import FALLBACK, PracticeModel, RateLimitError, StreamCutOff, tokenise


def ask(model, text, **settings):
    return model.chat([{"role": "user", "content": text}], **settings)


def test_same_answer_every_time():
    model = PracticeModel()
    first, second = ask(model, "What time do you open?"), ask(model, "What time do you open?")
    assert first["choices"] == second["choices"]
    assert first["choices"][0]["finish_reason"] == "stop"
    assert first["usage"]["total_tokens"] == first["usage"]["prompt_tokens"] + first["usage"]["completion_tokens"]


def test_falls_back_and_says_so():
    assert ask(PracticeModel(), "Tell me a joke")["choices"][0]["message"]["content"] == FALLBACK


def test_max_tokens_stops_early():
    choice = ask(PracticeModel(), "What time do you open?", max_tokens=3)["choices"][0]
    assert choice["finish_reason"] == "length"
    assert len(tokenise(choice["message"]["content"])) == 3


def test_tokens_join_back_into_the_text():
    text = "Is the flapjack vegan? It's £2.20 in 2026."
    assert "".join(tokenise(text)) == text


def test_faults_happen_in_order():
    model = PracticeModel(faults="429,ok")
    with pytest.raises(RateLimitError) as error:
        ask(model, "What time do you open?")
    assert error.value.retry_after == 1
    assert ask(model, "What time do you open?")["choices"][0]["message"]["content"]


def test_a_stream_joins_up_to_the_whole_answer():
    model = PracticeModel()
    whole = ask(model, "What time do you open?")["choices"][0]["message"]["content"]
    chunks = list(ask(model, "What time do you open?", stream=True))
    assert "".join(c["choices"][0]["delta"].get("content") or "" for c in chunks) == whole
    assert chunks[-1]["choices"][0]["finish_reason"] == "stop"


def test_a_cut_stream_raises_part_way():
    chunks = ask(PracticeModel(faults="cut"), "What time do you open?", stream=True)
    with pytest.raises(StreamCutOff):
        list(chunks)


def test_a_repeated_prefix_is_cached():
    model = PracticeModel()
    system = {"role": "system", "content": "You are Ask the Café. " * 40}
    model.chat([system, {"role": "user", "content": "What time do you open?"}])
    again = model.chat([system, {"role": "user", "content": "Is the flapjack vegan?"}])
    assert again["usage"]["prompt_tokens_details"]["cached_tokens"] >= 64
