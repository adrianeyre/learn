"""The errors a chat API can give back, with the HTTP status code each one comes with.

The Practice Model raises them when you ask it to with PRACTICE_MODEL_FAULTS (see README.md), and the remote
client raises the same ones for a real endpoint, so the code that handles them is the same either way.
"""

from __future__ import annotations


class ModelError(Exception):
    """Something went wrong calling the model. `status` is the HTTP status code (0 if there was none)."""

    status = 0
    retryable = False

    def __init__(self, message: str, *, retry_after: float | None = None) -> None:
        super().__init__(message)
        self.retry_after = retry_after


class BadRequestError(ModelError):
    """400: the request itself is wrong, such as a bad setting. Sending it again won't help."""

    status = 400


class AuthenticationError(ModelError):
    """401: the API key is missing or wrong. Sending it again won't help."""

    status = 401


class RateLimitError(ModelError):
    """429: too many requests or tokens for now. Wait (see `retry_after`), then try again."""

    status = 429
    retryable = True


class ServerError(ModelError):
    """500: something broke on the provider's side. Usually fine on a second try."""

    status = 500
    retryable = True


class OverloadedError(ModelError):
    """503: the provider is too busy right now. Wait, then try again."""

    status = 503
    retryable = True


class ModelTimeout(ModelError):
    """No answer before the timeout. The request may still be running on the provider's side."""

    retryable = True


class StreamCutOff(ModelError):
    """The connection closed part-way through a streamed answer."""

    retryable = True


def error_for_status(status: int, message: str, retry_after: float | None = None) -> ModelError:
    """The right error for an HTTP status code."""
    kinds: dict[int, type[ModelError]] = {
        400: BadRequestError,
        401: AuthenticationError,
        403: AuthenticationError,
        429: RateLimitError,
        503: OverloadedError,
        529: OverloadedError,
    }
    kind = kinds.get(status, ServerError if status >= 500 else BadRequestError)
    error = kind(message, retry_after=retry_after)
    error.status = status
    return error
