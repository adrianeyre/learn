from cafe.assistant import ask


def test_the_assistant_answers_from_the_documents(cafe):
    answer = ask("Is the chocolate brownie safe for someone with a nut allergy?")
    assert "hazelnuts" in answer
