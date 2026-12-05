"""Ask the Café's answers."""

from __future__ import annotations

from .llm import complete, reply_text


def ask(question: str) -> str:
    """Answer a customer's question."""
    messages = [{"role": "user", "content": question}]
    return reply_text(complete(messages))
