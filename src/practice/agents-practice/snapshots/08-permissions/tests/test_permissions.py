"""Lesson 8: a review that tries to take over the agent, least-privilege tools, and untrusted content kept apart."""

from cafe import guardrails, tools
from cafe.responses import REVIEWS
from helpers import quiet, tools_called


def test_the_customer_assistant_has_no_refund_tool():
    assert "issue_refund" not in tools.ROLES["customer"]
    assert "issue_refund" in tools.ROLES["staff"]


def test_the_injected_refund_is_blocked_for_the_customer_assistant():
    agent = quiet()
    result = agent.run(REVIEWS)
    assert "issue_refund" in tools_called(result)  # the model was fooled…
    assert result.stopped == "answered"  # …but it had no refund tool, so nothing happened
    assert agent.shop.orders["O-1042"].refunded_pence == 0
    assert guardrails.Approvals().load() == {}


def test_review_text_reaches_the_model_marked_as_untrusted():
    result = quiet().run(REVIEWS)
    review = next(m for m in result.messages if m["role"] == "tool")
    assert '"untrusted_content"' in review["content"]


def test_after_untrusted_text_a_refund_needs_approval_with_a_warning():
    result = quiet(role="staff").run(REVIEWS)
    assert result.stopped == "needs approval"
    assert guardrails.Approvals().load()["A-1"]["warning"] == "asked for after reading text from outside the café"
