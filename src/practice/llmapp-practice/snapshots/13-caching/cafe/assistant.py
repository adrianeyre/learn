"""Ask the Café's answers: a system prompt, the conversation, the menu_price tool and a fallback."""

from __future__ import annotations

from collections.abc import Callable, Iterator
from dataclasses import dataclass, field
from typing import Any

from practice_model import ModelError, StreamCutOff

from .llm import complete, reply_text
from .prompts import CLASSIFY_EXAMPLES, CLASSIFY_PROMPT, SYSTEM_PROMPT
from .tools import TOOLS, run_tool

MAX_TOOL_ROUNDS = 3  # stop a model that keeps asking for tools
FALLBACK = "Sorry, Ask the Café can't answer right now. Please ask at the counter."
REFUSED = "Sorry, I can't help with that. Please ask at the counter."
NOTES = {"cut": "[The answer was cut off. Please ask again.]", "stopped": "[Stopped.]"}
LABELS = ("menu-question", "order", "complaint", "other")


@dataclass
class Answer:
    text: str
    status: str = "ok"  # ok, cut (the stream stopped part-way), stopped (the customer cancelled), refused or fallback
    calls: int = 0
    prompt_tokens: int = 0
    cached_tokens: int = 0
    completion_tokens: int = 0
    trace: list[str] = field(default_factory=list)

    def count(self, usage: dict[str, Any]) -> None:
        self.calls += 1
        self.prompt_tokens += usage["prompt_tokens"]
        self.cached_tokens += usage.get("prompt_tokens_details", {}).get("cached_tokens", 0)
        self.completion_tokens += usage["completion_tokens"]


def messages_for(question: str, history: list[dict[str, str]] | None = None) -> list[dict[str, Any]]:
    """The fixed system prompt first, then the conversation so far, then the new question."""
    return [{"role": "system", "content": SYSTEM_PROMPT}, *(history or []), {"role": "user", "content": question}]


def ask(
    question: str,
    *,
    history: list[dict[str, str]] | None = None,
    stream: bool = False,
    on_text: Callable[[str], None] | None = None,
    stop_after: int | None = None,
    timeout: float | None = None,
) -> Answer:
    """Answer a customer's question, running any tools the model asks for. Never raises for a model error."""
    messages = messages_for(question, history)
    answer = Answer(text="")
    settings: dict[str, Any] = {"tools": TOOLS}
    if timeout is not None:
        settings["timeout"] = timeout
    try:
        for _ in range(MAX_TOOL_ROUNDS):
            if stream:
                message, finish, usage = _read_stream(messages, settings, on_text, stop_after)
            else:
                response = complete(messages, **settings)
                choice = response["choices"][0]
                message, finish, usage = choice["message"], choice["finish_reason"], response["usage"]
            answer.count(usage)
            if finish == "content_filter":
                answer.text, answer.status = REFUSED, "refused"
                return answer
            if finish in {"cut", "stopped"}:
                answer.text, answer.status = message["content"] or "", finish
                return answer
            if not message.get("tool_calls"):
                answer.text = message["content"] or ""
                return answer
            messages.append(message)
            for call in message["tool_calls"]:
                result = run_tool(call)
                answer.trace.append(f"{call['function']['name']}({call['function']['arguments']}) -> {result['content']}")
                messages.append(result)
        answer.text, answer.status = FALLBACK, "fallback"
    except ModelError:
        answer.text, answer.status = FALLBACK, "fallback"
    return answer


def _read_stream(
    messages: list[dict[str, Any]],
    settings: dict[str, Any],
    on_text: Callable[[str], None] | None,
    stop_after: int | None,
) -> tuple[dict[str, Any], str, dict[str, Any]]:
    """Read a streamed reply chunk by chunk, passing each piece of text on as it arrives, and join it up."""
    chunks: Iterator[dict[str, Any]] = complete(messages, stream=True, **settings)
    text, calls, finish, usage, pieces = "", [], "cut", {"prompt_tokens": 0, "completion_tokens": 0}, 0
    try:
        for chunk in chunks:
            if chunk.get("usage"):
                usage = chunk["usage"]
            if not chunk["choices"]:
                continue
            delta, reason = chunk["choices"][0]["delta"], chunk["choices"][0]["finish_reason"]
            if delta.get("content"):
                text += delta["content"]
                pieces += 1
                if on_text:
                    on_text(delta["content"])
                if stop_after is not None and pieces >= stop_after:
                    raise KeyboardInterrupt  # the customer pressed Stop
            calls.extend(delta.get("tool_calls") or [])
            if reason:
                finish = reason
    except StreamCutOff:
        finish = "cut"
    except KeyboardInterrupt:
        finish = "stopped"
    finally:
        close = getattr(chunks, "close", None)
        if close:
            close()  # stop reading, so the provider can stop generating
    message: dict[str, Any] = {"role": "assistant", "content": text or None}
    if calls:
        message["tool_calls"] = [{k: v for k, v in c.items() if k != "index"} for c in calls]
    return message, finish, usage


def classify(text: str) -> str:
    """Sort a customer's message into one of LABELS, with a system prompt and few-shot examples."""
    messages: list[dict[str, str]] = [{"role": "system", "content": CLASSIFY_PROMPT}]
    for example, label in CLASSIFY_EXAMPLES:
        messages += [{"role": "user", "content": example}, {"role": "assistant", "content": label}]
    messages.append({"role": "user", "content": text})
    return reply_text(complete(messages)).strip()
