"""Lessons 1 and 10: a fixed workflow and plain code, for jobs whose steps are known."""

from cafe import workflow
from cafe.guardrails import Limits
from cafe.responses import REORDER
from helpers import quiet


def test_a_fixed_workflow_checks_the_stock_then_writes_a_note():
    assert workflow.stock_note("lemon cake") == "Only 3 left of the lemon cake today: grab yours while you can!"


def test_plain_code_reorders_low_stock_the_same_every_time():
    assert workflow.reorder() == [("tomato soup", 16), ("lemon cake", 17), ("scone", 18)]
    assert workflow.reorder() == workflow.reorder()


def test_the_agent_does_the_same_job_with_five_model_calls():
    result = quiet(role="staff").run(REORDER)
    assert result.trace.summary()["model_calls"] == 5


def test_at_a_higher_temperature_the_agent_can_miss_an_item():
    agent = quiet(role="staff", temperature=0.8, seed=5, limits=Limits(steps=10))
    agent.run(REORDER)
    assert [item for item, _ in agent.shop.reorders] == ["tomato soup", "lemon cake"]
