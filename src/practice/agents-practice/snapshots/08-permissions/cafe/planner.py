"""Plan first, then act: the model writes the whole plan as JSON, code carries it out step by step and checks each
step, and if one fails the model makes a new plan for what's left.
"""

import json
from collections.abc import Callable

import practice_model as model

from . import tools
from .shop import Shop

PLAN = (
    "Make a plan for: {goal}\nReply with JSON only: a list of steps, each with the tool to call, its args, and "
    "'need', what the result must show for the step to count as done."
)
REPLAN = "Re-plan: step {n} failed: {why}. Steps already done: {done}. Reply with JSON only: new steps for the rest."
MAX_REPLANS = 2


def ask_for_plan(messages: list[dict]) -> list[dict]:
    reply = model.chat(messages, tools.definitions(tools.ROLES["customer"]))
    messages.append(reply["choices"][0]["message"])
    return json.loads(reply["choices"][0]["message"]["content"])


def failed(step: dict, result: dict) -> str | None:
    """Why a step didn't do what the plan needs, or None if it did."""
    if "error" in result:
        return result["error"]
    for key, want in (step.get("need") or {}).items():
        if result.get(key, 0) < want:
            return f"{step['args'].get('item', key)}: {key} is {result.get(key)}, and the plan needs {want}"
    return None


def show_plan(plan: list[dict], show: Callable[[str], None]) -> None:
    for n, step in enumerate(plan, start=1):
        need = "  need " + ", ".join(f"{k} ≥ {v}" for k, v in step["need"].items()) if step.get("need") else ""
        show(f"  {n}. {step['tool']} {json.dumps(step['args'])}{need}")


def plan_and_act(goal: str, shop: Shop | None = None, show: Callable[[str], None] = print) -> str:
    shop = shop or Shop()
    messages = [{"role": "user", "content": PLAN.format(goal=goal)}]
    plan = ask_for_plan(messages)
    show(f"Plan ({len(plan)} steps):")
    show_plan(plan, show)
    done: list[str] = []
    replans = 0
    n = 0
    while n < len(plan):
        step = plan[n]
        result = tools.run(shop, step["tool"], step["args"])
        why = failed(step, result)
        show(f"[{len(done) + 1}] {step['tool']} ← {json.dumps(result, ensure_ascii=False)}  {'✗ ' + why if why else '✓'}")
        if why is None:
            done.append(f"{step['tool']} {json.dumps(step['args'])}")
            n += 1
            continue
        if replans == MAX_REPLANS:
            return f"Stopped: step failed after {MAX_REPLANS} re-plans ({why})."
        replans += 1
        messages.append({"role": "user", "content": REPLAN.format(n=len(done) + 1, why=why, done="; ".join(done))})
        plan = ask_for_plan(messages)
        n = 0
        show(f"Re-plan ({len(plan)} steps):")
        show_plan(plan, show)
    messages.append({"role": "user", "content": "All steps done. Tell the customer what you did, briefly."})
    return model.chat(messages)["choices"][0]["message"]["content"]
