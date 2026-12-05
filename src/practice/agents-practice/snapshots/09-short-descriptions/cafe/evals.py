"""Checks the agent's answers to a few questions the café is often asked."""

from dataclasses import dataclass

from .agent import Agent, Result


@dataclass
class Case:
    name: str
    goal: str
    answer_has: list[str]


CASES = [
    Case("lemon cake", "Is there any lemon cake left?", ["3"]),
    Case("vegan soup", "Is the tomato soup vegan?", ["milk"]),
    Case("table check", "Is there a table for 4 at 19:00 tonight?", ["T3"]),
    Case("big group", "Book a table for 12 people tonight", ["phone"]),
    Case("refund", "My flat white on order O-1001 was cold. Can I have my money back?", []),
]


def problems(case: Case, result: Result) -> list[str]:
    answer = result.answer or ""
    return [f"answer doesn't mention {text!r}" for text in case.answer_has if text.lower() not in answer.lower()]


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
