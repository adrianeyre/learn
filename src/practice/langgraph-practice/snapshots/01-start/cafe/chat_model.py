"""The Practice Model as a LangChain chat model, so LangGraph sees a normal one (ADR 0024).

LangGraph and LangChain talk to every model through one class, `BaseChatModel`: messages in, an `AIMessage` out. This
adapter is that class for the Practice Model in practice_model/, which is free, works offline and needs no account or
API key. Its answers are authored in model/*.json, one for each prompt the Lessons send. Swapping in a real model means
changing `chat_model()` and nothing else.
"""

import json
import os
from collections.abc import Callable, Iterator, Sequence
from pathlib import Path
from typing import Any

import practice_model
from langchain_core.language_models import BaseChatModel
from langchain_core.messages import (
    AIMessage,
    AIMessageChunk,
    BaseMessage,
    HumanMessage,
    SystemMessage,
    ToolMessage,
)
from langchain_core.outputs import ChatGeneration, ChatGenerationChunk, ChatResult
from langchain_core.tools import BaseTool
from langchain_core.utils.function_calling import convert_to_openai_tool

ANSWERS = Path(__file__).resolve().parents[1] / "model"


class NoAuthoredAnswer(Exception):
    """Raised only when PRACTICE_MODEL_STRICT is set: CI uses it to prove every Lab's prompt has an answer."""


class PracticeChatModel(BaseChatModel):
    """The Practice Model, or the real model at PRACTICE_MODEL_URL if you set one (see README.md)."""

    @property
    def _llm_type(self) -> str:
        return "practice-model"

    def bind_tools(self, tools: Sequence[BaseTool | Callable | dict[str, Any]], **kwargs: Any):
        """A copy of this model that is told about these tools on every call."""
        return self.bind(tools=[convert_to_openai_tool(tool) for tool in tools], **kwargs)

    def _generate(self, messages: list[BaseMessage], stop=None, run_manager=None, **kwargs: Any) -> ChatResult:
        reply = practice_model.chat(_to_api(messages), responses=ANSWERS, tools=kwargs.get("tools"))
        _check_authored(reply, messages)
        message = reply["choices"][0]["message"]
        answer = AIMessage(
            content=message.get("content") or "",
            tool_calls=[
                {"name": call["function"]["name"], "args": json.loads(call["function"]["arguments"]), "id": call_id}
                for call, call_id in _calls(message, messages)
            ],
            usage_metadata=_usage(reply.get("usage")),
            response_metadata={"model_name": reply.get("model", "practice-model")},
        )
        return ChatResult(generations=[ChatGeneration(message=answer)])

    def _stream(
        self, messages: list[BaseMessage], stop=None, run_manager=None, **kwargs: Any
    ) -> Iterator[ChatGenerationChunk]:
        """The same answer, a token at a time (Lesson 9)."""
        if not practice_model.remote_url():
            _check_authored(practice_model.chat(_to_api(messages), responses=ANSWERS), messages)
        for part in practice_model.chat(_to_api(messages), responses=ANSWERS, tools=kwargs.get("tools"), stream=True):
            delta = part["choices"][0]["delta"] if part["choices"] else {}
            chunk = AIMessageChunk(
                content=delta.get("content") or "",
                tool_call_chunks=[
                    {
                        "name": call["function"].get("name"),
                        "args": call["function"].get("arguments"),
                        "id": call_id,
                        "index": call.get("index", number),
                    }
                    for number, (call, call_id) in enumerate(_calls(delta, messages))
                ],
                usage_metadata=_usage(part.get("usage")),
            )
            if chunk.content or chunk.tool_call_chunks or chunk.usage_metadata:
                if run_manager and chunk.content:
                    run_manager.on_llm_new_token(chunk.content, chunk=ChatGenerationChunk(message=chunk))
                yield ChatGenerationChunk(message=chunk)


def chat_model() -> PracticeChatModel:
    """The model every graph in this repository uses."""
    return PracticeChatModel()


def _to_api(messages: list[BaseMessage]) -> list[dict[str, Any]]:
    """LangChain's messages in the shape chat APIs use: a role, some content, and any tool calls."""
    sent: list[dict[str, Any]] = []
    for message in messages:
        if isinstance(message, SystemMessage):
            sent.append({"role": "system", "content": message.text})
        elif isinstance(message, HumanMessage):
            sent.append({"role": "user", "content": message.text})
        elif isinstance(message, ToolMessage):
            name = message.name
            if message.status == "error" and not practice_model.remote_url():
                name = f"{name} (failed)"  # so a tool that fails can have an authored answer of its own
            sent.append({"role": "tool", "content": message.text, "tool_call_id": message.tool_call_id, "name": name})
        elif isinstance(message, AIMessage):
            reply: dict[str, Any] = {"role": "assistant", "content": message.text}
            if message.tool_calls:
                reply["tool_calls"] = [
                    {
                        "id": call["id"],
                        "type": "function",
                        "function": {"name": call["name"], "arguments": json.dumps(call["args"])},
                    }
                    for call in message.tool_calls
                ]
            sent.append(reply)
    return sent


def _calls(message: dict[str, Any], history: list[BaseMessage]) -> list[tuple[dict[str, Any], str | None]]:
    """The message's tool calls, each with an id. The Practice Model numbers from 1 every time, so carry on counting."""
    calls = message.get("tool_calls") or []
    if practice_model.remote_url():
        return [(call, call.get("id")) for call in calls]
    made = sum(len(m.tool_calls) for m in history if isinstance(m, AIMessage))
    return [(call, f"call_{made + number}") for number, call in enumerate(calls, start=1)]


def _usage(usage: dict[str, int] | None) -> dict[str, int] | None:
    if not usage:
        return None
    return {
        "input_tokens": usage["prompt_tokens"],
        "output_tokens": usage["completion_tokens"],
        "total_tokens": usage["total_tokens"],
    }


def _check_authored(reply: dict[str, Any], messages: list[BaseMessage]) -> None:
    if os.environ.get("PRACTICE_MODEL_STRICT") and not reply.get("practice_model", {}).get("authored", True):
        raise NoAuthoredAnswer(f"no authored answer after: {messages[-1].text!r}")
