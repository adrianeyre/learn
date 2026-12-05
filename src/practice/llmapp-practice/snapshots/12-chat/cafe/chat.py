"""A conversation with Ask the Café: each question is sent with the conversation so far."""

from __future__ import annotations

from collections.abc import Iterable

from .assistant import ask
from .prompts import SYSTEM_PROMPT


def chat(questions: Iterable[str], *, usage: bool = False) -> None:
    transcript: list[str] = []
    for turn, question in enumerate(questions, start=1):
        # Put the conversation so far at the top of the system prompt, so the model knows what "it" means.
        so_far = "\n".join(transcript) or "(nothing yet)"
        answer = ask(question, system=f"Conversation so far:\n{so_far}\n\n{SYSTEM_PROMPT}")
        print(f"> {question}")
        print(answer.text)
        if usage:
            print(f"  [turn {turn}: {answer.prompt_tokens} prompt tokens ({answer.cached_tokens} cached), "
                  f"{answer.completion_tokens} completion tokens]")
        transcript += [f"Customer: {question}", f"Assistant: {answer.text}"]
