from cafe.checks import check_answer


def test_catches_a_hallucinated_nut_free_claim():
    problems = check_answer("Is the carrot cake nut-free?", "Yes! Our carrot cake is completely nut-free.")
    assert problems == ["the answer says the carrot cake is nut-free, but data/menu.json lists nuts (walnuts)."]


def test_passes_a_correct_answer():
    assert check_answer("Is the carrot cake nut-free?", "No. The carrot cake contains walnuts, so it isn't nut-free.") == []


def test_passes_a_true_nut_free_claim():
    assert check_answer("Is the lemon drizzle cake nut-free?", "Yes, the lemon drizzle cake is nut-free.") == []
