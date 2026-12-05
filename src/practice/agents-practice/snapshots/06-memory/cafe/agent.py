"""The agent loop: the model decides, a tool acts, the result goes back to the model, until it answers.

It always stops: when the model answers, or when it reaches the step limit.
"""

import json
from collections.abc import Callable
from dataclasses import dataclass, field

import practice_model as model

from . import tools
from .shop import Shop

SYSTEM = (
    'You are "Ask the Café", the Learn Café\'s assistant. Answer customers briefly and kindly. Use the tools to '
    "check stock, tables, prices and allergens: never guess them."
)


@dataclass
class Result:
    answer: str | None
    stopped: str  # why the loop stopped: "answered" or "step limit"
    steps: int
    messages: list[dict]


@dataclass
class Agent:
    max_steps: int = 6
    shop: Shop = field(default_factory=Shop)
    show: Callable[[str], None] = print
    temperature: float = 0.0
    seed: int = 0
    flaky: set[str] = field(default_factory=set)  # tools whose first call times out, to practise retries
    definitions: list[dict] | None = None  # tool definitions from elsewhere, such as an MCP server
    call_tool: Callable[[str, dict], dict] | None = None  # how to call them
    extra_tools: dict[str, tools.Tool] = field(default_factory=dict)

    def run(self, goal: str, history: list[dict] | None = None, system: str = SYSTEM) -> Result:
        messages = [{"role": "system", "content": system}, *(history or []), {"role": "user", "content": goal}]
        defs = self.definitions or (
            tools.definitions(tools.NAMES) + tools.definitions_of(self.extra_tools.values())
        )
        allowed = {d["function"]["name"] for d in defs}

        for step in range(1, self.max_steps + 1):
            reply = model.chat(messages, defs, temperature=self.temperature, seed=self.seed)
            message = reply["choices"][0]["message"]
            messages.append(message)
            calls = message.get("tool_calls") or []
            if not calls:  # no tool calls: the model has answered
                self.show(f"[{step}] model → answer")
                return Result(message["content"], "answered", step, messages)

            for tool_call in calls:
                name = tool_call["function"]["name"]
                args = json.loads(tool_call["function"]["arguments"] or "{}")
                self.show(f"[{step}] model → {name} {json.dumps(args, ensure_ascii=False)}")
                tool = tools.BY_NAME.get(name) or self.extra_tools.get(name)
                if name not in allowed or tool is None:
                    result = {"error": f"{name} isn't one of this agent's tools"}
                    self.show(f"[{step}] {name} ✗ blocked: not one of this agent's tools")
                else:
                    result = self._call(tool, args)
                    self.show(f"[{step}] {name} ← {json.dumps(result, ensure_ascii=False)}")
                messages.append({"role": "tool", "tool_call_id": tool_call["id"], "content": json.dumps(result)})

        return Result(None, "step limit", self.max_steps, messages)

    def _call(self, tool: tools.Tool, args: dict) -> dict:
        if tool.name in self.flaky:
            self.flaky.discard(tool.name)  # only the first call times out
            if self.call_tool is None:
                tools.run(self.shop, tool.name, args)  # it worked, but the reply was lost
            return {"error": f"timed out after 5 s waiting for {tool.name}. It may or may not have worked"}
        if self.call_tool is not None:
            return self.call_tool(tool.name, args)
        if tool.name in self.extra_tools:
            return tool.run(**args)
        return tools.run(self.shop, tool.name, args)
