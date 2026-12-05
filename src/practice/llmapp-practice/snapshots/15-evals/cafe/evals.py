"""Evals: run the order assistant on a fixed set of cases and score what comes back.

A unit test checks code that always gives the same answer. An eval checks behaviour that can vary: it runs many
realistic cases, scores each with simple checks, and reports a score to compare before and after a change.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

from .orders import take_order
from .prompts import ORDER_PROMPT_VERSION

CASES = Path("evals/orders.json")


def load(path: Path = CASES) -> list[dict[str, Any]]:
    return json.loads(path.read_text(encoding="utf-8"))["cases"]


def check(case: dict[str, Any], order: dict[str, Any] | None) -> dict[str, bool]:
    """Three simple checks: the reply was usable, the items are right, and the unavailable list is right."""
    want = case["expect"]
    got_items = sorted((order or {}).get("items", []), key=_order)
    return {
        "valid": order is not None,
        "items": order is not None and got_items == sorted(want["items"], key=_order),
        "unavailable": order is not None and sorted(order["unavailable"]) == sorted(want.get("unavailable", [])),
    }


def run(version: str = ORDER_PROMPT_VERSION, path: Path = CASES) -> tuple[list[str], float]:
    """Run every case and return the report's lines and the score (the share of cases that pass every check)."""
    cases = load(path)
    lines = [f"Order evals with prompt {version}: {len(cases)} cases", f"  {'case':<22} {'valid':^7}{'items':^7}{'unavailable':^13}".rstrip()]
    passed, tokens = 0, 0
    for case in cases:
        result = take_order(case["message"], version=version)
        tokens += result.prompt_tokens
        checks = check(case, result.order)
        passed += all(checks.values())
        marks = [("✓" if checks[name] else "✗").center(width) for name, width in (("valid", 7), ("items", 7), ("unavailable", 13))]
        lines.append(f"  {case['id']:<22} {''.join(marks)}".rstrip())
    score = passed / len(cases)
    lines.append(f"Score: {passed}/{len(cases)} ({score:.0%})   prompt tokens: {tokens:,} ({tokens // len(cases)} a case)")
    return lines, score


def _order(line: dict[str, Any]) -> tuple[str, str]:
    return line["name"], line.get("milk") or ""
