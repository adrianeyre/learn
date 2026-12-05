"""Optional: send the same chat calls to a real model, at any OpenAI-compatible endpoint.

Set these environment variables, and `practice_model.chat()` talks to that model instead of the Practice Model:

    PRACTICE_MODEL_URL       the API's base URL, such as http://localhost:11434/v1 for a local Ollama server
    PRACTICE_MODEL_NAME      the model to ask for, such as llama3.2 (default: practice-model-1)
    PRACTICE_MODEL_API_KEY   an API key, if the endpoint needs one (a local Ollama server doesn't)

This is optional. A hosted model may cost money, and a real model's answers differ from the ones the Terminal Labs
show (and from one run to the next). Only chat calls go to the real model: tokens, next-token probabilities,
sampling, the context window and embeddings always come from the Practice Model, because most real APIs don't show
them. Nothing is sent anywhere unless PRACTICE_MODEL_URL is set.
"""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.request
from collections.abc import Iterator
from typing import Any

from .assistant import MODEL_NAME, Message


def remote_url() -> str | None:
    """The real endpoint's URL, if PRACTICE_MODEL_URL is set."""
    url = os.environ.get("PRACTICE_MODEL_URL", "").strip()
    return url.rstrip("/") or None


class RemoteError(Exception):
    """The real endpoint couldn't be reached, or said no."""


def remote_chat(messages: list[Message], *, stream: bool = False, **options: Any) -> dict[str, Any] | Iterator[dict[str, Any]]:
    """POST the messages to {PRACTICE_MODEL_URL}/chat/completions and return the reply in the same shape."""
    url = remote_url()
    if url is None:
        raise RemoteError("PRACTICE_MODEL_URL isn't set")
    body: dict[str, Any] = {
        "model": os.environ.get("PRACTICE_MODEL_NAME", MODEL_NAME),
        "messages": messages,
        "stream": stream,
    }
    body.update({k: v for k, v in options.items() if v is not None})
    headers = {"Content-Type": "application/json"}
    key = os.environ.get("PRACTICE_MODEL_API_KEY")
    if key:
        headers["Authorization"] = f"Bearer {key}"
    request = urllib.request.Request(
        f"{url}/chat/completions", data=json.dumps(body).encode(), headers=headers, method="POST"
    )
    try:
        response = urllib.request.urlopen(request, timeout=120)  # noqa: S310 (the Learner chooses the URL)
    except urllib.error.URLError as error:
        raise RemoteError(f"Couldn't reach {url}: {error}") from error
    if not stream:
        with response:
            return json.loads(response.read())
    return _events(response)


def _events(response: Any) -> Iterator[dict[str, Any]]:
    """Server-sent events, one JSON chunk per `data:` line, until `data: [DONE]`."""
    with response:
        for raw in response:
            line = raw.decode("utf-8").strip()
            if not line.startswith("data:"):
                continue
            data = line[len("data:") :].strip()
            if data == "[DONE]":
                return
            yield json.loads(data)
