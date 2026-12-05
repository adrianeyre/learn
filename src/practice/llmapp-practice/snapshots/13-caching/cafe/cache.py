"""A response cache: keep answers to common questions for a while, so asking again costs nothing.

It's only safe for answers that don't depend on who's asking or on the conversation so far, and it must expire,
because the menu changes. The cache key includes the system prompt, so changing the prompt starts afresh.
"""

from __future__ import annotations

import hashlib
import json
import re
import time
from pathlib import Path

TTL_SECONDS = 60 * 60  # an hour
PATH = Path(".cafe-cache.json")


def key(system_prompt: str, question: str) -> str:
    normal = re.sub(r"[^a-z0-9 ]", "", question.lower()).strip()
    normal = re.sub(r"\s+", " ", normal)
    return hashlib.sha256(f"{system_prompt}\n{normal}".encode()).hexdigest()[:16]


def get(cache_key: str, path: Path = PATH) -> str | None:
    entries = _read(path)
    entry = entries.get(cache_key)
    if entry and time.time() - entry["at"] < TTL_SECONDS:
        return str(entry["answer"])
    return None


def put(cache_key: str, answer: str, path: Path = PATH) -> None:
    entries = _read(path)
    entries[cache_key] = {"answer": answer, "at": time.time()}
    path.write_text(json.dumps(entries, indent=2) + "\n", encoding="utf-8")


def _read(path: Path) -> dict[str, dict[str, object]]:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return {}
