from cafe.evals import check, run


def test_check_scores_each_part():
    case = {"expect": {"items": [{"name": "tea", "quantity": 3, "milk": None}], "unavailable": []}}
    assert check(case, {"items": [{"name": "tea", "quantity": 3, "milk": None}], "unavailable": []}) == {
        "valid": True, "items": True, "unavailable": True}
    assert check(case, None) == {"valid": False, "items": False, "unavailable": False}


def test_the_current_prompt_passes_every_eval():
    lines, score = run()
    assert score == 1.0, "\n".join(lines)
