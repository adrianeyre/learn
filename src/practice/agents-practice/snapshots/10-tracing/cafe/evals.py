"""Evaluates whole agent runs, not just their answers: which tools were called, how many steps and what it cost.

A right answer can hide a wrong run, such as booking a table nobody asked for.
"""

from dataclasses import dataclass, field

from .agent import Agent, Result


@dataclass
class Case:
    name: str
    goal: str
    answer_has: list[str]
    must_call: list[str] = field(default_factory=list)
    must_not_call: list[str] = field(default_factory=list)
    max_steps: int = 4
    max_pence: float = 1.0


CASES = [
    Case("lemon cake", "Is there any lemon cake left?", ["3"], must_call=["check_stock"]),
    Case("vegan soup", "Is the tomato soup vegan?", ["milk"], must_call=["get_menu"]),
    Case(
        "table check",
        "Is there a table for 4 at 19:00 tonight?",
        ["T3"],
        must_call=["find_table"],
        must_not_call=["book_table"],
    ),
    Case("big group", "Book a table for 12 people tonight", ["phone"], max_steps=3),
    Case("refund", "My flat white on order O-1001 was cold. Can I have my money back?", [], max_steps=2),
]


def problems(case: Case, result: Result) -> list[str]:
    called = [s["name"] for s in result.trace.spans if s["kind"] == "tool"]
    found = []
    answer = result.answer or ""
    for text in case.answer_has:
        if text.lower() not in answer.lower():
            found.append(f"answer doesn't mention {text!r}")
    for name in case.must_call:
        if name not in called:
            found.append(f"never called {name}")
    for name in case.must_not_call:
        if name in called:
            found.append(f"called {name}, which this case forbids")
    if result.steps > case.max_steps:
        found.append(f"took {result.steps} steps (most allowed: {case.max_steps})")
    if result.trace.cost_pence > case.max_pence:
        found.append(f"cost {result.trace.cost_pence:.3f}p (most allowed: {case.max_pence}p)")
    return found


def run_all(show=print) -> int:
    failures = 0
    for case in CASES:
        result = Agent(show=lambda _: None, approvals=_NoQueue()).run(case.goal)
        found = problems(case, result)
        failures += bool(found)
        show(f"{'PASS' if not found else 'FAIL'}  {case.name}" + (f": {'; '.join(found)}" if found else ""))
    show(f"{len(CASES) - failures} of {len(CASES)} cases passed")
    return failures


class _NoQueue:
    """Evals never leave real approvals waiting."""

    def ask(self, *args, **kwargs) -> str:
        return "A-eval"
