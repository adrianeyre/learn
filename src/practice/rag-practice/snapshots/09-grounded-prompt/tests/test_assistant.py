from cafe.assistant import ask
from cafe.chunking import Chunk
from cafe.ingest import ingest
from cafe.prompt import build, fit

SCONE = Chunk("allergens#fruit-scone", "allergens.md", "Fruit scone", "2026-12-01", "public",
              "Fruit scone\nContains wheat (gluten), milk and egg.")


def test_the_prompt_puts_chunks_between_delimiters():
    system, user = build("Does the scone contain egg?", [SCONE])
    assert "only from the context" in system["content"]
    assert '<chunk id="allergens#fruit-scone">' in user["content"]
    assert user["content"].endswith("Question: Does the scone contain egg?")


def test_chunks_that_dont_fit_the_budget_are_left_out():
    assert fit([SCONE, SCONE], budget=20) == [SCONE]


def test_the_assistant_answers_from_the_documents(cafe):
    ingest()
    answer = ask("Is the chocolate brownie safe for someone with a nut allergy?")
    assert "hazelnuts" in answer.text
