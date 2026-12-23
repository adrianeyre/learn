from cafe.agent import build


def test_with_no_tools_the_model_can_only_say_it_does_not_know():
    messages = build().invoke({"messages": ["Is there any lemon cake left?"]})["messages"]
    assert "can't see the café's stock" in messages[-1].text
