"""A conversation with Ask the Café: each question is sent with the conversation so far."""

from __future__ import annotations

from collections.abc import Iterable

from .assistant import ask

MAX_HISTORY = 4  # messages to send back each turn: the last two questions and their answers


def trim(history: list[dict[str, str]]) -> list[dict[str, str]]:
    """Only the most recent messages, so a long conversation doesn't send ever more tokens."""
    return history[-MAX_HISTORY:]


def chat(questions: Iterable[str], *, usage: bool = False) -> None:
    history: list[dict[str, str]] = []
    for turn, question in enumerate(questions, start=1):
        answer = ask(question, history=trim(history))
        print(f"> {question}")
        print(answer.text)
        if usage:
            print(f"  [turn {turn}: {answer.prompt_tokens} prompt tokens ({answer.cached_tokens} cached), "
                  f"{answer.completion_tokens} completion tokens]")
        history += [{"role": "user", "content": question}, {"role": "assistant", "content": answer.text}]
