"""The Practice Model: a small, scripted stand-in for a Large Language Model, for learning (ADR 0023).

It is free, works offline and gives the same output on every computer, every time. See README.md in this folder.

    from practice_model import chat, tokenise, BaseModel, embed

    reply = chat([{"role": "user", "content": "What's in a flat white?"}], responses=Path("model"))
    print(reply["choices"][0]["message"]["content"])
"""

from __future__ import annotations

from collections.abc import Iterator
from pathlib import Path
from typing import Any

from .assistant import (
    CONTEXT_WINDOW,
    FALLBACK,
    MODEL_NAME,
    TRAINING_CUTOFF,
    ContextWindowExceeded,
    Message,
    PracticeModel,
    normalise,
    usage_of,
)
from .base import END, BaseModel, Prediction, Step
from .embeddings import Embedding, cosine_similarity, dimensions, embed
from .remote import RemoteError, remote_chat, remote_url
from .tokeniser import Token, count_tokens, detokenise, show, tokenise, vocabulary, vocabulary_size

__all__ = [
    "CONTEXT_WINDOW",
    "END",
    "FALLBACK",
    "MODEL_NAME",
    "TRAINING_CUTOFF",
    "BaseModel",
    "ContextWindowExceeded",
    "Embedding",
    "Message",
    "PracticeModel",
    "Prediction",
    "RemoteError",
    "Step",
    "Token",
    "chat",
    "cosine_similarity",
    "count_tokens",
    "detokenise",
    "dimensions",
    "embed",
    "normalise",
    "remote_chat",
    "remote_url",
    "show",
    "tokenise",
    "usage_of",
    "vocabulary",
    "vocabulary_size",
]


def chat(
    messages: list[Message], *, responses: Path | None = None, **options: Any
) -> dict[str, Any] | Iterator[dict[str, Any]]:
    """Send messages to the Practice Model (or to a real model, if PRACTICE_MODEL_URL is set)."""
    if remote_url():
        return remote_chat(messages, **options)
    return PracticeModel(responses).chat(messages, **options)
