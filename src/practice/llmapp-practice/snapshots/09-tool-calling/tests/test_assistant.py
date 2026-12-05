from cafe.assistant import ask
from cafe.llm import complete, reply_text


def test_a_model_call_returns_a_chat_completion():
    response = complete([{"role": "user", "content": "What time do you open?"}])
    assert response["choices"][0]["finish_reason"] == "stop"
    assert set(response["usage"]) >= {"prompt_tokens", "completion_tokens", "total_tokens"}
    assert reply_text(response)


def test_ask_gives_the_same_answer_every_time():
    assert ask("What time do you open?").text == ask("What time do you open?").text
