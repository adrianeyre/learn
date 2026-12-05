"""Ask the Café's answers: a system prompt and the menu_price tool, and sorting customers' messages."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

from .llm import complete, reply_text
from .prompts import CLASSIFY_EXAMPLES, CLASSIFY_PROMPT, SYSTEM_PROMPT
from .tools import TOOLS, run_tool

MAX_TOOL_ROUNDS = 3  # stop a model that keeps asking for tools
GAVE_UP = "Sorry, I couldn't work that out. Please ask at the counter."
LABELS = ("menu-question", "order", "complaint", "other")


@dataclass
class Answer:
    text: str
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


def messages_for(question: str) -> list[dict[str, Any]]:
    """The standing rules go in the system message; the customer's question is the user message."""
    return [{"role": "system", "content": SYSTEM_PROMPT}, {"role": "user", "content": question}]


def ask(question: str) -> Answer:
    """Answer a customer's question, running any tools the model asks for."""
    messages = messages_for(question)
    answer = Answer(text="")
    for _ in range(MAX_TOOL_ROUNDS):
        response = complete(messages, tools=TOOLS)
        answer.count(response["usage"])
        message = response["choices"][0]["message"]
        if not message.get("tool_calls"):
            answer.text = message["content"] or ""
            return answer
        messages.append(message)
        for call in message["tool_calls"]:
            result = run_tool(call)
            answer.trace.append(f"{call['function']['name']}({call['function']['arguments']}) -> {result['content']}")
            messages.append(result)
    answer.text = GAVE_UP
    return answer


def classify(text: str) -> str:
    """Sort a customer's message into one of LABELS, with a system prompt and few-shot examples."""
    messages: list[dict[str, str]] = [{"role": "system", "content": CLASSIFY_PROMPT}]
    for example, label in CLASSIFY_EXAMPLES:
        messages += [{"role": "user", "content": example}, {"role": "assistant", "content": label}]
    messages.append({"role": "user", "content": text})
    return reply_text(complete(messages)).strip()
