from cafe.assistant import WITHHELD, ask
from cafe.citations import check, sources
from cafe.chunking import Chunk
from cafe.ingest import ingest
from cafe.prompt import build, fit
from practice_model import REFUSAL

SCONE = Chunk("allergens#fruit-scone", "allergens.md", "Fruit scone", "2026-12-01", "public",
              "Fruit scone\nContains wheat (gluten), milk and egg.")


def test_the_prompt_puts_chunks_between_delimiters():
    system, user = build("Does the scone contain egg?", [SCONE])
    assert "only from the context" in system["content"]
    assert '<chunk id="allergens#fruit-scone">' in user["content"]
    assert user["content"].endswith("Question: Does the scone contain egg?")


def test_chunks_that_dont_fit_the_budget_are_left_out():
    assert fit([SCONE, SCONE], budget=20) == [SCONE]


def test_citations_must_be_chunks_in_the_prompt_that_support_the_answer():
    assert check("The fruit scone contains egg. [allergens#fruit-scone]", [SCONE]) == []
    assert check("The fruit scone contains egg. [allergens#scone]", [SCONE]) == [
        "[allergens#scone] isn't one of the chunks in the prompt"
    ]
    assert check("The fruit scone contains egg.", [SCONE]) == ["the answer doesn't cite any chunk"]
    assert check(REFUSAL, [SCONE]) == []
    assert sources("Yes. [allergens#fruit-scone]", [SCONE]) == ["allergens.md › Fruit scone (updated 2026-12-01)"]


def test_the_assistant_answers_from_the_documents(cafe):
    ingest()
    answer = ask("Is the chocolate brownie safe for someone with a nut allergy?")
    assert "hazelnuts" in answer.text
    assert answer.sources == ["allergens.md › Chocolate brownie (updated 2026-12-01)"]


def test_a_bad_citation_is_never_shown(cafe):
    ingest()
    assert ask("Is the hummus wrap vegan?").text == WITHHELD


def test_staff_notes_are_for_staff_only(cafe):
    ingest()
    assert ask("How much does the café pay for a brownie?").text == REFUSAL
    assert "£1.10" in ask("How much does the café pay for a brownie?", audience="staff").text
