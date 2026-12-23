import socket

import pytest
from langchain_core.messages import AIMessage, HumanMessage, ToolMessage
from langchain_core.tools import tool

from cafe.chat_model import NoAuthoredAnswer, chat_model


@tool
def check_stock(item: str) -> str:
    """How many of an item are left."""
    return "3 left"


CAKE = HumanMessage("Is there any lemon cake left?")


def test_it_answers_like_any_chat_model():
    reply = chat_model().invoke("What's in a flat white?")
    assert isinstance(reply, AIMessage)
    assert "double espresso" in reply.text
    assert reply.usage_metadata["total_tokens"] == (
        reply.usage_metadata["input_tokens"] + reply.usage_metadata["output_tokens"]
    )


def test_it_only_calls_tools_it_was_given():
    assert chat_model().invoke([CAKE]).tool_calls == []
    call = chat_model().bind_tools([check_stock]).invoke([CAKE]).tool_calls[0]
    assert (call["name"], call["args"], call["id"]) == ("check_stock", {"item": "lemon cake"}, "call_1")


def test_it_reads_tool_results():
    model = chat_model().bind_tools([check_stock])
    asked = model.invoke([CAKE])
    result = ToolMessage("3 left", tool_call_id="call_1", name="check_stock")
    assert "3 slices" in model.invoke([CAKE, asked, result]).text


def test_streaming_gives_the_same_answer_in_pieces():
    pieces = [chunk.text for chunk in chat_model().stream("What's in a flat white?")]
    assert len(pieces) > 5
    assert "".join(pieces) == chat_model().invoke("What's in a flat white?").text


def test_streamed_tool_calls_add_up():
    whole = None
    for chunk in chat_model().bind_tools([check_stock]).stream([CAKE]):
        whole = chunk if whole is None else whole + chunk
    assert whole.tool_calls[0]["args"] == {"item": "lemon cake"}


def test_an_unknown_prompt_is_never_guessed(monkeypatch):
    with pytest.raises(NoAuthoredAnswer):
        chat_model().invoke("Who won the football last night?")
    monkeypatch.delenv("PRACTICE_MODEL_STRICT")
    assert chat_model().invoke("Who won the football last night?").text.startswith("I'm the Practice Model")


def test_the_network_guard_works():
    with pytest.raises(AssertionError, match="tried to connect"):
        socket.create_connection(("192.0.2.1", 443), timeout=1)
