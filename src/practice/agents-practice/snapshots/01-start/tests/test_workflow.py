"""Lesson 1: a fixed workflow, where code decides the steps."""

from cafe import workflow


def test_a_fixed_workflow_checks_the_stock_then_writes_a_note():
    assert workflow.stock_note("lemon cake") == "Only 3 left of the lemon cake today: grab yours while you can!"
