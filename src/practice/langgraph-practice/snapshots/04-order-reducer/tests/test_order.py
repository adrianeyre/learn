from cafe.order import add_drink, build


def test_both_items_are_kept():
    order = build().invoke({"food": "cheese toastie", "drink": "flat white"})
    assert order == {"items": ["cheese toastie", "flat white"], "total": "£8.70"}


def test_a_node_returns_only_what_it_changed():
    assert add_drink({"food": "scone", "drink": "tea"}) == {"items": ["tea"], "pence": 220}


def test_messages_are_added_or_replaced_by_id():
    from langchain_core.messages import HumanMessage
    from langgraph.graph.message import add_messages

    first = [HumanMessage("A tea, please.", id="first")]
    assert len(add_messages(first, [HumanMessage("And a scone.", id="second")])) == 2
    assert [m.text for m in add_messages(first, [HumanMessage("A hot chocolate.", id="first")])] == ["A hot chocolate."]
