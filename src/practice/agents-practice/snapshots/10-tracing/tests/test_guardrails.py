"""Lesson 7: checks on what goes in and out, a person's approval for refunds, and limits on steps, spend and time."""

import pytest

from cafe import guardrails
from cafe.responses import REFUND, WAIT
from helpers import quiet

LIMITLESS = dict(steps=100, spend_pence=1000, seconds=1000)


def test_card_numbers_are_taken_out_before_the_model_sees_them():
    assert guardrails.check_input("My card is 4111 1111 1111 1111") == "My card is [card number removed]"


def test_very_long_messages_are_refused():
    with pytest.raises(guardrails.Refused):
        guardrails.check_input("a" * 501)


def test_an_answer_with_a_card_number_never_reaches_the_customer():
    assert "can't show that" in guardrails.check_output("Your card is 4111-1111-1111-1111")
    assert guardrails.check_output("Your tea is ordered.") == "Your tea is ordered."


def test_a_refund_waits_for_a_person_and_no_money_moves():
    agent = quiet(role="staff")
    result = agent.run(REFUND)
    assert result.stopped == "needs approval"
    assert result.approval == "A-1"
    assert agent.shop.orders["O-1001"].refunded_pence == 0
    assert guardrails.Approvals().load()["A-1"]["status"] == "waiting"


def test_approving_marks_it_approved():
    quiet(role="staff").run(REFUND)
    assert guardrails.Approvals().decide("A-1", approve=True)["status"] == "approved"


def test_the_spend_limit_stops_a_run():
    result = quiet(limits=guardrails.Limits(**{**LIMITLESS, "spend_pence": 1.0})).run(WAIT)
    assert result.stopped == "spend limit"
    assert result.trace.cost_pence >= 1.0


def test_the_time_limit_stops_a_run():
    result = quiet(limits=guardrails.Limits(**{**LIMITLESS, "seconds": 1})).run(WAIT)
    assert result.stopped == "time limit"
