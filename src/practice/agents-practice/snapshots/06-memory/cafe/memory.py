"""Memory for a conversation that goes on: three kinds, kept apart.

- **Conversation history**: the messages so far. It grows every turn, so old turns are summarised to stay inside
  the model's context window.
- **Working state**: what the agent is in the middle of (today's booking and orders), kept by code, exactly.
- **Long-term memory**: facts worth keeping for next time, saved in memory/<customer>.json. Never payment details.
"""

import json
import re
from pathlib import Path

import practice_model as model

from .tools import Tool, _schema

SUMMARISE = (
    "Summarise this conversation for the café's assistant in a few sentences. Keep names, questions answered and "
    "preferences. Leave out payment details.\n\n"
)
BUDGET = 900  # summarise when the history is more tokens than this, well inside the context window
SECRETS = re.compile(r"\b(?:\d[ -]?){12,18}\d\b|\bcard\b|\bcvv\b|\bpin\b|\bpassword\b", re.IGNORECASE)


def history_tokens(history: list[dict]) -> int:
    return model.tokens.count_messages(history)


def fit(history: list[dict]) -> list[dict]:
    """Replaces older turns with a summary if the history is over budget."""
    if history_tokens(history) <= BUDGET:
        return history
    latest = max(i for i, m in enumerate(history) if m["role"] == "user")  # keep the latest turn word for word
    old, recent = history[:latest], history[latest:]
    transcript = "\n".join(f"{m['role']}: {m['content']}" for m in old if m.get("content") and m["role"] != "tool")
    reply = model.chat([{"role": "user", "content": SUMMARISE + transcript}])
    summary = reply["choices"][0]["message"]["content"]
    return [{"role": "system", "content": f"Summary of the conversation so far: {summary}"}, *recent]


class LongTermMemory:
    def __init__(self, customer: str, folder: Path = Path("memory")):
        self.path = folder / f"{customer}.json"

    def facts(self) -> list[str]:
        return json.loads(self.path.read_text())["facts"] if self.path.exists() else []

    def remember(self, fact: str) -> dict:
        if SECRETS.search(fact):
            return {"error": "not saved: never keep card numbers or other payment details. Pay at the counter"}
        facts = self.facts()
        if fact not in facts:
            facts.append(fact)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.path.write_text(json.dumps({"facts": facts}, indent=2) + "\n")
        return {"saved": fact}

    def tool(self) -> Tool:
        return Tool(
            "remember",
            "Save a fact about this customer for their next visit, such as a favourite drink. Never payment details.",
            _schema(["fact"], fact={"type": "string"}),
            self.remember,
            changes_things=True,
        )


def update_state(state: dict, name: str, result: dict) -> None:
    """Working state: code records what was booked and ordered, so it's never lost in a summary."""
    if name == "book_table" and "booked" in result:
        state["booking"] = f"{result['booked']} for {result['people']} at {result['time']}"
    if name == "place_order" and "order_id" in result:
        state.setdefault("orders", [])
        if result["order_id"] not in state["orders"]:
            state["orders"].append(result["order_id"])
