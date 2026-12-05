"""Ask the Café's answers, and sorting customers' messages so the right person sees them."""

from __future__ import annotations

from .llm import complete, reply_text
from .prompts import question_prompt


def ask(question: str) -> str:
    """Answer a customer's question from the café's information."""
    messages = [{"role": "user", "content": question_prompt(question)}]
    return reply_text(complete(messages))


LABELS = ("menu-question", "order", "complaint", "other")


def classify(text: str) -> str:
    """Sort a customer's message into one of LABELS."""
    prompt = f"Classify this customer message as menu-question, order, complaint or other.\n\nMessage: {text}"
    return reply_text(complete([{"role": "user", "content": prompt}])).strip()
