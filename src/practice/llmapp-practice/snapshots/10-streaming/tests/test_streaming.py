import pytest

from cafe.assistant import ask
from practice_model import PracticeModel


def test_streaming_gives_the_same_answer():
    pieces = []
    answer = ask("What time do you open?", stream=True, on_text=pieces.append)
    assert "".join(pieces) == answer.text == ask("What time do you open?").text


def test_tools_work_when_streaming_too():
    assert ask("How much is a flat white?", stream=True).text == "A flat white is £3.30."


def test_stopping_a_stream_keeps_what_arrived():
    answer = ask("What can I have for breakfast?", stream=True, stop_after=3)
    assert (answer.status, answer.text) == ("stopped", "For breakfas")  # tokens: "For", " brea", "kfas"


def test_a_cut_stream_is_reported(monkeypatch):
    monkeypatch.setattr("cafe.llm.model", lambda: PracticeModel(faults="cut"))
    answer = ask("What can I have for breakfast?", stream=True)
    assert (answer.status, answer.text) == ("cut", "For breakfast we have")
