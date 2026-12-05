"""The Practice Model: a scripted stand-in for a Large Language Model (ADR 0023).

It takes the same request a real chat API takes (a list of messages, plus optional tools, a response format,
a temperature and a token limit) and gives back the same shape of answer. Instead of predicting tokens, it looks
up an **authored response**: an answer written in advance for the prompts the Lessons use, kept as JSON in a
responses folder. So it gives the same answer every run, for free and offline.

How it picks a response: every authored response has a `match` (conditions on the request, such as "the
customer's message contains 'flapjack'" or "a tool result has come back"). Of the responses whose conditions all
hold, the most specific one wins. If none match, you get the fallback answer, which says so.
"""

from __future__ import annotations

import copy
import hashlib
import json
import os
import re
import time
from collections.abc import Iterator
from pathlib import Path
from typing import Any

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
from .embeddings import embed
from .sampling import choose
from .tokeniser import count_tokens, tokenise

NAME = "practice-model-1"
FALLBACK = (
    "[Practice Model] I don't have an authored answer for this prompt. I only replay answers written for the "
    "Lessons, so try a prompt from the Lesson, or set LEARN_MODEL_URL to use a real model (see README.md)."
)
# Prompt caching: a prefix the model has seen before is cached in blocks of this many tokens.
CACHE_BLOCK = 64
# How long a reply takes: a wait before the first token, then a little for each token.
FIRST_TOKEN_SECONDS = 0.3
SECONDS_PER_TOKEN = 0.02
# A cut-off stream stops after this many tokens.
CUT_AFTER_TOKENS = 6

Message = dict[str, Any]


class PracticeModel:
    """A deterministic chat model. Call `chat()` as you would a real chat API."""

    name = NAME

    def __init__(
        self,
        responses: str | Path = "model_responses",
        *,
        faults: str | None = None,
        delay: bool | None = None,
    ) -> None:
        self.responses = _load(Path(responses))
        spec = os.environ.get("PRACTICE_MODEL_FAULTS", "") if faults is None else faults
        self._faults = [f.strip().lower() for f in spec.split(",") if f.strip()]
        self.delay = os.environ.get("PRACTICE_MODEL_DELAY", "1") != "0" if delay is None else delay
        self._seen: list[list[str]] = []

    # ---- the API ------------------------------------------------------------------------------------------------
    def chat(
        self,
        messages: list[Message],
        *,
        tools: list[dict[str, Any]] | None = None,
        response_format: dict[str, Any] | None = None,
        temperature: float = 0.0,
        max_tokens: int | None = None,
        seed: int | None = None,
        stream: bool = False,
        timeout: float | None = None,
    ) -> dict[str, Any] | Iterator[dict[str, Any]]:
        """Answer a conversation. Returns a chat completion, or an iterator of chunks when `stream` is true."""
        _check(messages, temperature, max_tokens)
        fault = self._faults.pop(0) if self._faults else "ok"
        _raise_for(fault, timeout)

        prompt = _prompt_tokens(messages, tools, response_format)
        cached = self._cached_tokens(prompt)
        reply = self._reply(messages, tools, response_format, temperature, seed)
        content, finish = reply.get("content"), reply.get("finish_reason", "stop")
        tool_calls = reply.get("tool_calls")
        refusal = None
        if fault == "refusal":
            content, tool_calls, refusal, finish = None, None, "I can't help with that request.", "content_filter"
        if tool_calls:
            finish = "tool_calls"
        answer_tokens = tokenise(content) if isinstance(content, str) else []
        if max_tokens is not None and len(answer_tokens) > max_tokens:
            answer_tokens, finish = answer_tokens[:max_tokens], "length"
            content = "".join(answer_tokens)

        rid = "pm-" + hashlib.sha256(json.dumps([messages, tools, response_format], sort_keys=True).encode()).hexdigest()[:10]
        calls = [
            {
                "id": f"call_{hashlib.sha256(f'{rid}{i}'.encode()).hexdigest()[:8]}",
                "type": "function",
                "function": {"name": c["name"], "arguments": json.dumps(c.get("arguments", {}))},
            }
            for i, c in enumerate(tool_calls or [])
        ]
        completion = len(answer_tokens) + sum(count_tokens(c["function"]["arguments"]) + 3 for c in calls)
        usage = {
            "prompt_tokens": len(prompt),
            "completion_tokens": completion,
            "total_tokens": len(prompt) + completion,
            "prompt_tokens_details": {"cached_tokens": cached},
        }
        seconds = FIRST_TOKEN_SECONDS + SECONDS_PER_TOKEN * completion
        if timeout is not None and self.delay and seconds > timeout:
            time.sleep(timeout)
            raise ModelTimeout(f"no answer within {timeout:g}s")

        message: Message = {"role": "assistant", "content": content}
        if calls:
            message["tool_calls"] = calls
        if refusal:
            message["refusal"] = refusal
        if stream:
            return self._stream(rid, message, answer_tokens, finish, usage, cut=fault == "cut")
        if fault == "cut":
            raise StreamCutOff("the connection closed before the answer arrived")
        self._wait(seconds)
        return {
            "id": rid,
            "object": "chat.completion",
            "model": NAME,
            "choices": [{"index": 0, "message": message, "finish_reason": finish}],
            "usage": usage,
        }

    def embed(self, text: str) -> list[float]:
        """A fixed embedding for the text (see embeddings.py)."""
        return embed(text)

    def tokenise(self, text: str) -> list[str]:
        """The tokens the Practice Model splits the text into (see tokeniser.py)."""
        return tokenise(text)

    # ---- inside the model ---------------------------------------------------------------------------------------
    def _reply(
        self,
        messages: list[Message],
        tools: list[dict[str, Any]] | None,
        response_format: dict[str, Any] | None,
        temperature: float,
        seed: int | None,
    ) -> dict[str, Any]:
        request = _features(messages, tools, response_format)
        best: tuple[int, dict[str, Any]] | None = None
        for entry in self.responses:
            score = _score(entry.get("match", {}), request)
            if score is not None and (best is None or score > best[0]):
                best = (score, entry)
        if best is None:
            return {"content": FALLBACK}
        reply = copy.deepcopy(best[1].get("reply", {}))
        if "alternatives" in reply:
            options = reply.pop("alternatives")
            reply.update(options[choose([o.get("weight", 1.0) for o in options], temperature, seed)])
            reply.pop("weight", None)
        if not isinstance(reply.get("content", ""), str) and reply.get("content") is not None:
            reply["content"] = json.dumps(reply["content"])
        return reply

    def _cached_tokens(self, prompt: list[str]) -> int:
        best = 0
        for earlier in self._seen:
            same = 0
            for a, b in zip(prompt, earlier):
                if a != b:
                    break
                same += 1
            best = max(best, same)
        self._seen.append(prompt)
        return best // CACHE_BLOCK * CACHE_BLOCK

    def _wait(self, seconds: float) -> None:
        if self.delay:
            time.sleep(seconds)

    def _stream(
        self,
        rid: str,
        message: Message,
        tokens: list[str],
        finish: str,
        usage: dict[str, Any],
        *,
        cut: bool,
    ) -> Iterator[dict[str, Any]]:
        def chunk(delta: dict[str, Any], finish_reason: str | None = None) -> dict[str, Any]:
            return {
                "id": rid,
                "object": "chat.completion.chunk",
                "model": NAME,
                "choices": [{"index": 0, "delta": delta, "finish_reason": finish_reason}],
            }

        start = time.monotonic()
        self._wait(FIRST_TOKEN_SECONDS)
        yield chunk({"role": "assistant", "content": ""})
        for i, token in enumerate(tokens):
            if cut and i == CUT_AFTER_TOKENS:
                raise StreamCutOff("the connection closed part-way through the answer")
            if self.delay:  # keep to a steady pace, however long the reader took with the last chunk
                time.sleep(max(0.0, start + FIRST_TOKEN_SECONDS + SECONDS_PER_TOKEN * i - time.monotonic()))
            yield chunk({"content": token})
        if message.get("tool_calls"):
            yield chunk({"tool_calls": [dict(c, index=i) for i, c in enumerate(message["tool_calls"])]})
        if message.get("refusal"):
            yield chunk({"refusal": message["refusal"]})
        last = chunk({}, finish)
        last["usage"] = usage
        yield last


# ---- helpers ----------------------------------------------------------------------------------------------------
def _load(folder: Path) -> list[dict[str, Any]]:
    entries: list[dict[str, Any]] = []
    for path in sorted(folder.glob("*.json")):
        entries.extend(json.loads(path.read_text(encoding="utf-8"))["responses"])
    return entries


def _check(messages: list[Message], temperature: float, max_tokens: int | None) -> None:
    if not messages:
        raise BadRequestError("messages must not be empty")
    for m in messages:
        if m.get("role") not in {"system", "user", "assistant", "tool"}:
            raise BadRequestError(f"unknown role: {m.get('role')!r}")
    if not 0 <= temperature <= 2:
        raise BadRequestError("temperature must be between 0 and 2")
    if max_tokens is not None and max_tokens < 1:
        raise BadRequestError("max_tokens must be at least 1")


def _raise_for(fault: str, timeout: float | None) -> None:
    name, _, after = fault.partition(":")
    if name == "429":
        raise RateLimitError("rate limit reached", retry_after=float(after or 1))
    if name == "500":
        raise ServerError("the server had an error")
    if name in {"503", "overloaded"}:
        raise OverloadedError("the model is overloaded", retry_after=float(after) if after else None)
    if name == "401":
        raise AuthenticationError("invalid API key")
    if name == "400":
        raise BadRequestError("the request was not valid")
    if name == "timeout":
        raise ModelTimeout(f"no answer within {timeout or 60:g}s")
    if name not in {"ok", "cut", "refusal"}:
        raise ValueError(f"unknown fault in PRACTICE_MODEL_FAULTS: {fault!r}")


def _text(message: Message) -> str:
    parts = [message.get("content") or ""]
    for call in message.get("tool_calls") or []:
        parts.append(call["function"]["name"] + call["function"]["arguments"])
    return "".join(parts)


def _prompt_tokens(
    messages: list[Message], tools: list[dict[str, Any]] | None, response_format: dict[str, Any] | None
) -> list[str]:
    """The prompt as the model reads it: tools, then each message with a small overhead for its role."""
    tokens: list[str] = []
    if tools:
        tokens += tokenise(json.dumps(tools))
    for m in messages:
        tokens += ["<|" + m["role"] + "|>"] + tokenise(_text(m)) + ["<|end|>", "\n"]
    if response_format:
        tokens += tokenise(json.dumps(response_format))
    return tokens + ["<|assistant|>"]


def _normal(text: str) -> str:
    return re.sub(r"\s+", " ", text.lower()).strip()


def _features(
    messages: list[Message], tools: list[dict[str, Any]] | None, response_format: dict[str, Any] | None
) -> dict[str, Any]:
    users = [m for m in messages if m["role"] == "user"]
    trailing_tools: list[str] = []
    for m in reversed(messages):
        if m["role"] != "tool":
            break
        trailing_tools.append(_normal(m.get("content") or ""))
    return {
        "user": _normal(users[-1].get("content") or "").rstrip("?!. ") if users else "",
        "user_text": _normal(users[-1].get("content") or "") if users else "",
        "system": _normal(" ".join(m.get("content") or "" for m in messages if m["role"] == "system")),
        "prompt": _normal(" ".join(_text(m) for m in messages)),
        "has_system": any(m["role"] == "system" for m in messages),
        "tools": {t["function"]["name"] for t in tools or []},
        "format": (response_format or {}).get("type", "text"),
        "last_role": messages[-1]["role"],
        "tool_results": " ".join(trailing_tools),
        "turns": len(users),
    }


def _score(match: dict[str, Any], request: dict[str, Any]) -> int | None:
    """How specifically `match` fits the request, or None if one of its conditions doesn't hold."""
    score = 0
    for key, want in match.items():
        if key == "user":
            ok, points = request["user"] == _normal(want).rstrip("?!. "), 3
        elif key in {"user_contains", "system_contains", "prompt_contains", "tool_result_contains"}:
            where = {"user_contains": "user_text", "system_contains": "system", "prompt_contains": "prompt",
                     "tool_result_contains": "tool_results"}[key]
            ok, points = all(_normal(w) in request[where] for w in want), len(want)
        elif key in {"system_lacks", "prompt_lacks"}:
            where = "system" if key == "system_lacks" else "prompt"
            ok, points = not any(_normal(w) in request[where] for w in want), len(want)
        elif key == "no_system":
            ok, points = request["has_system"] != want, 1
        elif key == "tools":
            ok = set(want) <= request["tools"] if isinstance(want, list) else bool(request["tools"]) == want
            points = 1
        elif key == "format":
            ok, points = request["format"] == want, 1
        elif key == "last_role":
            ok, points = request["last_role"] == want, 1
        elif key == "turns":
            ok, points = request["turns"] == want, 1
        else:
            raise ValueError(f"unknown match condition: {key!r}")
        if not ok:
            return None
        score += points
    return score


__all__ = ["PracticeModel", "ModelError", "NAME", "FALLBACK"]
