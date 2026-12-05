"""Ask the Café's answers."""

from __future__ import annotations

from .llm import complete, reply_text
from .prompts import question_prompt


def ask(question: str) -> str:
    """Answer a customer's question from the café's information."""
    messages = [{"role": "user", "content": question_prompt(question)}]
    return reply_text(complete(messages))
