"""Checking the assistant's answers in code, before a customer sees them.

A model can say something confident and wrong, so anything that matters is checked against the café's own data.
This check looks for answers that call a menu item nut-free when data/menu.json says it contains nuts.
"""

from __future__ import annotations

import re

from .common import menu

NUT_FREE = re.compile(r"\b(nut-free|no nuts|without (any )?nuts|safe .*nut allergy)\b", re.IGNORECASE)


def check_answer(question: str, answer: str) -> list[str]:
    """Problems with the answer's allergen claims, or an empty list if there are none."""
    problems = []
    if not NUT_FREE.search(answer) or re.search(r"\b(no|isn't|not)\b[^.]*nut-free", answer, re.IGNORECASE):
        return problems
    for item in menu():
        nuts = [a for a in item["allergens"] if a.startswith("nuts")]
        mentioned = item["name"] in question.lower() or item["name"] in answer.lower()
        if nuts and mentioned:
            problems.append(f"the answer says the {item['name']} is nut-free, but data/menu.json lists {nuts[0]}.")
    return problems
