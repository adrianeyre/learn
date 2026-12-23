"""The Practice Model's assistant: a chat API in the shape real ones use, with authored answers.

A real chat model is a base model that has been trained further to follow instructions and hold a conversation. You
send it a list of **messages** (each with a **role**: `system`, `user`, `assistant` or `tool`) and it sends back the
next assistant message, plus how many tokens you used.

This one can't really think, so its answers are **authored**: written by hand, in the JSON files of a repository's
`model/` folder, for every prompt the Lessons use. Some are wrong on purpose, where a Lesson shows a model failing.
Any other prompt gets an honest fallback that says so. Everything else works like the real thing:

- messages in, one assistant message out, with `usage` counted by the Practice Model's own tokeniser;
- a **context window**: a request bigger than it is refused, and a reply that won't fit is cut off;
- **structured output**: ask for `response_format={"type": "json_object"}` and get JSON back;
- **tool calling**: pass `tools`, and an authored answer may ask you to call one instead of replying;
- **streaming**: pass `stream=True` and get the reply a token at a time, as chunks.

An authored answer is chosen by the last user message (ignoring case, extra spaces and the final punctuation). An
answer can also list words in `when`, which must all appear in an earlier message (such as the system prompt); the
answer whose `when` words match best wins.
"""

from __future__ import annotations

import hashlib
import json
import re
from collections.abc import Iterator
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from .tokeniser import count_tokens, detokenise, tokenise

MODEL_NAME = "practice-model-1"
CONTEXT_WINDOW = 512
TRAINING_CUTOFF = "June 2026"
FALLBACK = (
    "I'm the Practice Model, a small stand-in for a real LLM, and I only have answers written for the prompts the "
    "Lessons use. I don't have one for that prompt, so I won't guess. Try a prompt from the Lesson, or point me at a "
    "real model: see the README."
)

Message = dict[str, Any]


class ContextWindowExceeded(Exception):
    """The messages don't fit in the context window."""


def normalise(text: str) -> str:
    """Lower case, straight quotes, single spaces and no punctuation at the end, for matching prompts."""
    text = text.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
    text = re.sub(r"\s+", " ", text.strip().lower())
    return text.rstrip("?.! ")


@dataclass(frozen=True)
class Authored:
    """One authored answer."""

    prompt: str
    reply: str | None = None
    when: tuple[str, ...] = ()
    json: Any = None
    tool_calls: tuple[dict[str, Any], ...] = ()
    after_tool: str | None = None
    source: str = ""
    extra: dict[str, Any] = field(default_factory=dict)


def load_responses(folder: Path) -> list[Authored]:
    """Every authored answer in the folder's JSON files, in file-name order."""
    answers: list[Authored] = []
    for path in sorted(Path(folder).glob("*.json")):
        data = json.loads(path.read_text(encoding="utf-8"))
        for entry in data["responses"]:
            known = {"prompt", "reply", "when", "json", "tool_calls", "after_tool", "note"}
            answers.append(
                Authored(
                    prompt=entry["prompt"],
                    reply=entry.get("reply"),
                    when=tuple(entry.get("when", ())),
                    json=entry.get("json"),
                    tool_calls=tuple(entry.get("tool_calls", ())),
                    after_tool=entry.get("after_tool"),
                    source=path.name,
                    extra={k: v for k, v in entry.items() if k not in known},
                )
            )
    return answers


def usage_of(messages: list[Message], reply: str = "") -> dict[str, int]:
    """Token counts the way the API reports them: the messages in, the reply out."""
    prompt = sum(count_tokens(str(m.get("content") or "")) for m in messages)
    completion = count_tokens(reply)
    return {"prompt_tokens": prompt, "completion_tokens": completion, "total_tokens": prompt + completion}


class PracticeModel:
    """The Practice Model's chat API, answering from the authored responses in a folder."""

    def __init__(self, responses: Path | None = None, *, context_window: int = CONTEXT_WINDOW) -> None:
        self.responses = load_responses(responses) if responses else []
        self.context_window = context_window

    def find(self, messages: list[Message]) -> Authored | None:
        """The authored answer for these messages, or None."""
        users = [m for m in messages if m.get("role") == "user"]
        if not users:
            return None
        prompt = normalise(str(users[-1].get("content") or ""))
        last = messages[-1]
        tool = last.get("name") if last.get("role") == "tool" else None
        earlier = " ".join(str(m.get("content") or "") for m in messages[:-1]).lower()
        best: Authored | None = None
        for answer in self.responses:
            if normalise(answer.prompt) != prompt or answer.after_tool != tool:
                continue
            if not all(word.lower() in earlier for word in answer.when):
                continue
            if best is None or len(answer.when) > len(best.when):
                best = answer
        return best

    def is_authored(self, prompt: str) -> bool:
        """Whether a prompt has any authored answer."""
        return any(normalise(a.prompt) == normalise(prompt) for a in self.responses)

    def chat(
        self,
        messages: list[Message],
        *,
        temperature: float = 0.0,
        seed: int = 0,
        max_tokens: int | None = None,
        response_format: dict[str, Any] | None = None,
        tools: list[dict[str, Any]] | None = None,
        stream: bool = False,
    ) -> dict[str, Any] | Iterator[dict[str, Any]]:
        """Send messages and get the next assistant message back (or a stream of chunks)."""
        del temperature, seed  # Authored answers don't change with sampling settings.
        prompt_tokens = usage_of(messages)["prompt_tokens"]
        if prompt_tokens > self.context_window:
            raise ContextWindowExceeded(
                f"This request is {prompt_tokens} tokens, but the Practice Model's context window is "
                f"{self.context_window} tokens."
            )
        answer = self.find(messages)
        call_id = "chatcmpl-practice-" + hashlib.sha256(json.dumps(messages).encode()).hexdigest()[:8]
        tool_names = {t.get("function", t).get("name") for t in tools or []}
        if answer and answer.tool_calls and all(c["name"] in tool_names for c in answer.tool_calls):
            message: Message = {
                "role": "assistant",
                "content": None,
                "tool_calls": [
                    {
                        "id": f"call_{i}",
                        "type": "function",
                        "function": {"name": c["name"], "arguments": json.dumps(c.get("arguments", {}))},
                    }
                    for i, c in enumerate(answer.tool_calls, start=1)
                ],
            }
            return self._result(call_id, messages, message, "tool_calls", answer, stream)
        if response_format and response_format.get("type") in ("json_object", "json_schema"):
            if answer and answer.json is not None:
                content = json.dumps(answer.json)
            else:
                content = json.dumps({"error": "no authored JSON answer for this prompt"})
        elif answer and answer.reply is not None:
            content = answer.reply
        else:
            content = FALLBACK
        room = self.context_window - prompt_tokens
        limit = room if max_tokens is None else min(room, max_tokens)
        reply_tokens = tokenise(content)
        finish = "stop"
        if len(reply_tokens) > limit:
            content = detokenise(reply_tokens[:limit])
            finish = "length"
        return self._result(call_id, messages, {"role": "assistant", "content": content}, finish, answer, stream)

    def _result(
        self,
        call_id: str,
        messages: list[Message],
        message: Message,
        finish: str,
        answer: Authored | None,
        stream: bool,
    ) -> dict[str, Any] | Iterator[dict[str, Any]]:
        usage = usage_of(messages, message.get("content") or json.dumps(message.get("tool_calls", "")))
        if stream:
            return _chunks(call_id, message, finish, usage)
        return {
            "id": call_id,
            "object": "chat.completion",
            "model": MODEL_NAME,
            "choices": [{"index": 0, "message": message, "finish_reason": finish}],
            "usage": usage,
            "practice_model": {"authored": answer is not None},
        }


def _chunks(call_id: str, message: Message, finish: str, usage: dict[str, int]) -> Iterator[dict[str, Any]]:
    """The reply as streamed chunks: the role, then one token at a time, then why it stopped."""

    def chunk(delta: Message, reason: str | None = None) -> dict[str, Any]:
        return {
            "id": call_id,
            "object": "chat.completion.chunk",
            "model": MODEL_NAME,
            "choices": [{"index": 0, "delta": delta, "finish_reason": reason}],
        }

    yield chunk({"role": "assistant"})
    if message.get("tool_calls"):
        yield chunk({"tool_calls": message["tool_calls"]})
    else:
        pending: list = []
        for token in tokenise(message.get("content") or ""):
            pending.append(token)
            if token.byte is not None and "�" in detokenise(pending):
                continue  # Part of a character stored in several bytes: send it once it's whole.
            yield chunk({"content": detokenise(pending)})
            pending = []
        if pending:
            yield chunk({"content": detokenise(pending)})
    last = chunk({}, finish)
    last["usage"] = usage
    yield last
