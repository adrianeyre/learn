"""Tests for the Practice Model itself. Copy them with the package: they catch a copy that has drifted."""

import json
from pathlib import Path

import pytest

from practice_model import (
    CONTEXT_WINDOW,
    FALLBACK,
    BaseModel,
    ContextWindowExceeded,
    PracticeModel,
    cosine_similarity,
    count_tokens,
    detokenise,
    embed,
    tokenise,
)
from practice_model.sampling import apply_temperature, apply_top_p


@pytest.fixture
def responses(tmp_path: Path) -> Path:
    (tmp_path / "test.json").write_text(
        json.dumps(
            {
                "responses": [
                    {"prompt": "Hello", "reply": "Hi! Welcome to the Learn Café."},
                    {"prompt": "Hello", "when": ["pirate"], "reply": "Ahoy!"},
                    {"prompt": "Two lattes, please", "json": {"items": [{"name": "latte", "quantity": 2}]}},
                    {"prompt": "Is there any milk?", "tool_calls": [{"name": "check_stock", "arguments": {"item": "milk"}}]},
                    {"prompt": "Is there any milk?", "after_tool": "check_stock", "reply": "Yes, plenty."},
                ]
            }
        )
    )
    return tmp_path


def user(text: str) -> list[dict]:
    return [{"role": "user", "content": text}]


def test_tokenising_and_joining_gives_back_the_same_text():
    for text in ["Can I have a latte?", "Un café au lait", "Order 2026 costs £12.50", "カフェ"]:
        assert detokenise(tokenise(text)) == text


def test_common_words_are_single_tokens_and_rare_words_split():
    assert [t.text for t in tokenise("Can I have a latte?")] == ["Can", " I", " have", " a", " latte", "?"]
    assert len(tokenise(" affogato")) > 1


def test_numbers_split_into_groups_of_three_digits():
    assert [t.text for t in tokenise("2026")] == ["202", "6"]


def test_next_token_probabilities_add_up_to_one():
    prediction = BaseModel.pretrained().predict(tokenise("Our most popular drink is the"))
    assert sum(prediction.probabilities.values()) == pytest.approx(1)


def test_the_same_seed_gives_the_same_text():
    model = BaseModel.pretrained()
    first = BaseModel.text_of(model.generate("Try our new", temperature=1.5, seed=7))
    assert BaseModel.text_of(model.generate("Try our new", temperature=1.5, seed=7)) == first


def test_temperature_zero_puts_everything_on_the_likeliest_token():
    assert apply_temperature({"a": 0.6, "b": 0.4}, 0) == {"a": 1.0, "b": 0.0}


def test_top_p_drops_the_long_tail():
    assert set(apply_top_p({"a": 0.5, "b": 0.3, "c": 0.2}, 0.8)) == {"a", "b"}


def test_similar_words_have_similar_embeddings():
    latte = embed("latte").vector
    assert cosine_similarity(latte, embed("cappuccino").vector) > cosine_similarity(latte, embed("brownie").vector)


def test_chat_answers_in_the_api_shape(responses: Path):
    reply = PracticeModel(responses).chat(user("hello!"))
    assert reply["choices"][0]["message"] == {"role": "assistant", "content": "Hi! Welcome to the Learn Café."}
    assert reply["usage"]["total_tokens"] == count_tokens("hello!") + count_tokens("Hi! Welcome to the Learn Café.")


def test_when_words_choose_between_answers(responses: Path):
    messages = [{"role": "system", "content": "Talk like a pirate."}, *user("Hello")]
    assert PracticeModel(responses).chat(messages)["choices"][0]["message"]["content"] == "Ahoy!"


def test_any_other_prompt_gets_the_fallback(responses: Path):
    reply = PracticeModel(responses).chat(user("What's the meaning of life?"))
    assert reply["choices"][0]["message"]["content"] == FALLBACK
    assert reply["practice_model"]["authored"] is False


def test_structured_output(responses: Path):
    reply = PracticeModel(responses).chat(user("Two lattes, please"), response_format={"type": "json_object"})
    assert json.loads(reply["choices"][0]["message"]["content"]) == {"items": [{"name": "latte", "quantity": 2}]}


def test_tool_calling(responses: Path):
    model = PracticeModel(responses)
    tools = [{"type": "function", "function": {"name": "check_stock"}}]
    reply = model.chat(user("Is there any milk?"), tools=tools)
    call = reply["choices"][0]["message"]["tool_calls"][0]
    assert reply["choices"][0]["finish_reason"] == "tool_calls"
    assert (call["function"]["name"], json.loads(call["function"]["arguments"])) == ("check_stock", {"item": "milk"})
    after = [*user("Is there any milk?"), reply["choices"][0]["message"], {"role": "tool", "name": "check_stock", "tool_call_id": call["id"], "content": "40"}]
    assert model.chat(after, tools=tools)["choices"][0]["message"]["content"] == "Yes, plenty."


def test_streaming_sends_the_reply_a_token_at_a_time(responses: Path):
    chunks = list(PracticeModel(responses).chat(user("Hello"), stream=True))
    text = "".join(c["choices"][0]["delta"].get("content", "") for c in chunks)
    assert text == "Hi! Welcome to the Learn Café."
    assert len(chunks) > 3
    assert chunks[-1]["choices"][0]["finish_reason"] == "stop"


def test_a_request_bigger_than_the_context_window_is_refused(responses: Path):
    with pytest.raises(ContextWindowExceeded):
        PracticeModel(responses).chat(user("latte " * CONTEXT_WINDOW * 2))


def test_max_tokens_cuts_the_reply_off(responses: Path):
    reply = PracticeModel(responses).chat(user("Hello"), max_tokens=2)
    assert reply["choices"][0]["finish_reason"] == "length"
    assert reply["usage"]["completion_tokens"] == 2
