"""Sends the same request to a real model instead, through any OpenAI-compatible chat endpoint (ADR 0023).

Optional, and never needed for a Lesson. Set PRACTICE_MODEL_URL to the endpoint's base URL, such as Ollama's
http://localhost:11434/v1, and PRACTICE_MODEL_NAME to the model to use. If the endpoint needs a key, put it in
PRACTICE_MODEL_API_KEY. A hosted model may cost money, and a real model's answers will differ from the Terminal Labs.
"""

import json
import os
import time
import urllib.request


def configured() -> bool:
    return bool(os.environ.get("PRACTICE_MODEL_URL"))


def chat(messages: list[dict], tools: list[dict] | None = None, **options) -> dict:
    body: dict = {"model": os.environ.get("PRACTICE_MODEL_NAME", "llama3.2"), "messages": messages}
    if tools:
        body["tools"] = tools
    body.update({k: v for k, v in options.items() if v is not None})
    headers = {"Content-Type": "application/json"}
    if key := os.environ.get("PRACTICE_MODEL_API_KEY"):
        headers["Authorization"] = f"Bearer {key}"
    url = os.environ["PRACTICE_MODEL_URL"].rstrip("/") + "/chat/completions"
    request = urllib.request.Request(url, data=json.dumps(body).encode(), headers=headers, method="POST")
    started = time.monotonic()
    with urllib.request.urlopen(request, timeout=120) as response:
        reply = json.load(response)
    reply["latency_ms"] = round((time.monotonic() - started) * 1000)
    return reply
