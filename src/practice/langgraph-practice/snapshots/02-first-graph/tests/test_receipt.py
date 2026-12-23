from cafe.receipt import build


def test_the_receipt_has_the_price():
    assert build().invoke({"item": "flat white"}) == {
        "item": "flat white",
        "price": 320,
        "text": "1 × flat white, £3.20. Thank you!",
    }


def test_the_diagram_shows_both_nodes_in_order():
    diagram = build().get_graph().draw_mermaid()
    assert "look_up_price --> write_receipt" in diagram
