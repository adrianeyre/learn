"""Things every command shares: where the files are, the menu, and the Practice Model's assistant."""

from __future__ import annotations

import json
import sys
from functools import lru_cache
from pathlib import Path
from typing import Any

from practice_model import PracticeModel, chat, remote_url

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
MODEL = ROOT / "model"

SYSTEM_PROMPT = (
    "You are Ask the Café, the assistant in the Learn Café's ordering app. "
    "Answer customers' questions about the menu in one or two friendly sentences."
)


@lru_cache(maxsize=1)
def menu() -> list[dict[str, Any]]:
    """The café's menu items, from data/menu.json."""
    return json.loads((DATA / "menu.json").read_text(encoding="utf-8"))["items"]


def find_item(name: str) -> dict[str, Any] | None:
    """A menu item by name (ignoring case), or None."""
    for item in menu():
        if item["name"] == name.strip().lower():
            return item
    return None


def practice_model() -> PracticeModel:
    """The Practice Model, answering from the authored responses in model/."""
    return PracticeModel(MODEL)


def ask_model(messages: list[dict[str, Any]], **options: Any) -> dict[str, Any]:
    """Send messages to the Practice Model, or to a real model if PRACTICE_MODEL_URL is set."""
    if remote_url():
        print(f"(Asking the real model at {remote_url()}: answers will differ from the Lesson.)", file=sys.stderr)
    reply = chat(messages, responses=MODEL, **options)
    assert isinstance(reply, dict)
    return reply


def content_of(reply: dict[str, Any]) -> str:
    """The text of the assistant's reply."""
    return reply["choices"][0]["message"].get("content") or ""


def bar(fraction: float, width: int = 20) -> str:
    """A bar of # characters, as long as the fraction of width."""
    return "#" * round(fraction * width)
