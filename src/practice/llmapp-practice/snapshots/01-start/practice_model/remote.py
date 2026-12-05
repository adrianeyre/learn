"""A client for a real model behind any OpenAI-compatible chat endpoint, with the same `chat()` as the Practice Model.

This is optional and never needed for a Lesson. Set LEARN_MODEL_URL to the endpoint's base URL, such as
http://localhost:11434/v1 for a local model run with Ollama, and LEARN_MODEL_NAME to the model's name. For a
hosted provider, also set LEARN_MODEL_KEY to your API key: that may cost money, and a real model's answers will
differ from the Terminal Labs. Only the standard library is used (urllib), so there is nothing extra to install.
"""

from __future__ import annotations

import json
import os
import socket
import urllib.error
import urllib.request
from collections.abc import Iterator
from typing import Any

from .errors import ModelTimeout, StreamCutOff, error_for_status


class RemoteModel:
    """Talks to POST {url}/chat/completions."""

    def __init__(self, url: str, name: str, key: str | None = None) -> None:
        self.url = url.rstrip("/") + "/chat/completions"
        self.name = name
        self.key = key

    def chat(
        self,
        messages: list[dict[str, Any]],
        *,
        tools: list[dict[str, Any]] | None = None,
        response_format: dict[str, Any] | None = None,
        temperature: float = 0.0,
        max_tokens: int | None = None,
        seed: int | None = None,
        stream: bool = False,
        timeout: float | None = None,
    ) -> dict[str, Any] | Iterator[dict[str, Any]]:
        body: dict[str, Any] = {"model": self.name, "messages": messages, "temperature": temperature}
        for key, value in {"tools": tools, "response_format": response_format, "max_tokens": max_tokens,
                           "seed": seed}.items():
            if value is not None:
                body[key] = value
        if stream:
            body["stream"] = True
            body["stream_options"] = {"include_usage": True}
        headers = {"Content-Type": "application/json"}
        if self.key:
            headers["Authorization"] = f"Bearer {self.key}"
        request = urllib.request.Request(self.url, data=json.dumps(body).encode(), headers=headers, method="POST")
        try:
            response = urllib.request.urlopen(request, timeout=timeout or 60)
        except urllib.error.HTTPError as error:
            after = error.headers.get("Retry-After")
            detail = error.read().decode(errors="replace")[:300]
            raise error_for_status(error.code, detail or error.reason, float(after) if after else None) from None
        except (TimeoutError, socket.timeout):
            raise ModelTimeout(f"no answer within {timeout or 60:g}s") from None
        except urllib.error.URLError as error:
            raise StreamCutOff(f"could not reach {self.url}: {error.reason}") from None
        if not stream:
            with response:
                return json.load(response)
        return _events(response)


def _events(response: Any) -> Iterator[dict[str, Any]]:
    """Reads server-sent events: lines of `data: {...}`, ending with `data: [DONE]`."""
    with response:
        for raw in response:
            line = raw.decode().strip()
            if not line.startswith("data:"):
                continue
            data = line[5:].strip()
            if data == "[DONE]":
                return
            yield json.loads(data)
    raise StreamCutOff("the stream ended without [DONE]")


def connect(responses: str = "model_responses") -> Any:
    """The Practice Model, or a real model if LEARN_MODEL_URL is set."""
    url = os.environ.get("LEARN_MODEL_URL")
    if url:
        return RemoteModel(url, os.environ.get("LEARN_MODEL_NAME", ""), os.environ.get("LEARN_MODEL_KEY"))
    from .model import PracticeModel

    return PracticeModel(responses)
