from cafe.assistant import ask
from cafe.ingest import ingest



def test_the_assistant_answers_from_the_documents(cafe):
    ingest()
    answer = ask("Is the chocolate brownie safe for someone with a nut allergy?")
    assert "hazelnuts" in answer.text
