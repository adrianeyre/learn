"""Ask the Café's answers, and sorting customers' messages so the right person sees them."""

from __future__ import annotations

from .llm import complete, reply_text
from .prompts import CLASSIFY_EXAMPLES, CLASSIFY_PROMPT, SYSTEM_PROMPT

LABELS = ("menu-question", "order", "complaint", "other")


def messages_for(question: str) -> list[dict[str, str]]:
    """The standing rules go in the system message; the customer's question is the user message."""
    return [{"role": "system", "content": SYSTEM_PROMPT}, {"role": "user", "content": question}]


def ask(question: str) -> str:
    """Answer a customer's question from the café's information."""
    return reply_text(complete(messages_for(question)))


def classify(text: str) -> str:
    """Sort a customer's message into one of LABELS, with a system prompt and few-shot examples."""
    messages: list[dict[str, str]] = [{"role": "system", "content": CLASSIFY_PROMPT}]
    for example, label in CLASSIFY_EXAMPLES:
        messages += [{"role": "user", "content": example}, {"role": "assistant", "content": label}]
    messages.append({"role": "user", "content": text})
    return reply_text(complete(messages)).strip()
