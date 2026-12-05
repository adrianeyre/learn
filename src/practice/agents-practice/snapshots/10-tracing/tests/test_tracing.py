"""Lesson 9: trace every model call and tool call, and evaluate whole runs."""

import json

from cafe import evals, tracing
from cafe.responses import TABLE_CHECK
from helpers import quiet


def test_every_model_call_and_tool_call_is_traced_with_tokens_and_timing():
    result = quiet().run(TABLE_CHECK)
    kinds = [(s["kind"], s["step"]) for s in result.trace.spans]
    assert kinds == [("model", 1), ("tool", 1), ("model", 2)]
    model_call = result.trace.spans[0]
    assert model_call["input_tokens"] > 0 and model_call["output_tokens"] > 0 and model_call["ms"] > 0


def test_the_same_run_gives_the_same_trace():
    first, second = quiet().run(TABLE_CHECK).trace, quiet().run(TABLE_CHECK).trace
    first.save()
    shown = tracing.show()
    second.save()
    assert tracing.show() == shown
    assert json.loads(tracing.LAST.read_text())["stopped"] == "answered"


def test_a_whole_run_can_fail_even_when_its_answer_is_right():
    case = next(c for c in evals.CASES if c.name == "table check")
    result = quiet().run(TABLE_CHECK)
    result.trace.spans.insert(1, {"kind": "tool", "name": "book_table"})
    assert evals.problems(case, result) == ["called book_table, which this case forbids"]


def test_every_eval_case_passes():
    assert evals.run_all(show=lambda _: None) == 0
