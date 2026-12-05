"""The Practice Model: a small, scripted stand-in for a Large Language Model (ADR 0023). See README.md."""

from .embeddings import cosine_similarity, embed
from .errors import (
    AuthenticationError,
    BadRequestError,
    ModelError,
    ModelTimeout,
    OverloadedError,
    RateLimitError,
    ServerError,
    StreamCutOff,
)
from .model import FALLBACK, NAME, PracticeModel
from .remote import RemoteModel, connect
from .tokeniser import count_tokens, tokenise

__all__ = [
    "FALLBACK",
    "NAME",
    "AuthenticationError",
    "BadRequestError",
    "ModelError",
    "ModelTimeout",
    "OverloadedError",
    "PracticeModel",
    "RateLimitError",
    "RemoteModel",
    "ServerError",
    "StreamCutOff",
    "connect",
    "cosine_similarity",
    "count_tokens",
    "embed",
    "tokenise",
]
