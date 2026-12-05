from practice_model import CONTEXT_WINDOW, REFUSAL, ContextWindowError, chat, count_tokens, embed, tokenize


def test_tokens_split_long_words_into_pieces():
    assert tokenize("A chocolate brownie, £2.90.") == ["A", "choco", "late", "brown", "ie", ",", "£", "2", ".", "90", "."]
    assert count_tokens("") == 0


def test_embeddings_are_the_same_every_time_and_have_length_one():
    vector = embed("Is the brownie safe for a nut allergy?")
    assert vector == embed("Is the brownie safe for a nut allergy?")
    assert len(vector) == 20
    assert abs(sum(v * v for v in vector) - 1) < 0.001


def test_a_prompt_bigger_than_the_context_window_is_refused():
    try:
        chat([{"role": "user", "content": "word " * CONTEXT_WINDOW}])
    except ContextWindowError as error:
        assert error.tokens > CONTEXT_WINDOW
    else:
        raise AssertionError("expected a ContextWindowError")


def test_the_response_has_the_shape_of_a_chat_api():
    response = chat([{"role": "user", "content": "Do you deliver?"}])
    assert response["choices"][0]["message"]["role"] == "assistant"
    assert set(response["usage"]) == {"prompt_tokens", "completion_tokens"}


def test_grounded_prompts_without_the_evidence_get_the_refusal():
    messages = [
        {"role": "system", "content": "Answer only from the context."},
        {"role": "user", "content": '<context>\n<chunk id="faq#1">\nDogs are welcome.\n</chunk>\n</context>\n\nQuestion: Do you deliver?'},
    ]
    assert chat(messages)["choices"][0]["message"]["content"] == REFUSAL
