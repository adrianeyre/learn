def by_name(spans):
    return {span.name: span for span in spans}


def test_an_order_is_one_trace_with_a_span_for_each_step(cafe):
    cafe.order(customer="C-1001", item="latte", milk="oat")
    spans = by_name(span for span in cafe.spans() if span.instrumentation_scope.name == "cafe.orders")
    assert set(spans) == {"POST /orders", "take payment", "call kitchen", "loyalty points"}
    root = spans["POST /orders"]
    assert root.parent is None
    assert {span.context.trace_id for span in spans.values()} == {root.context.trace_id}
    assert spans["take payment"].parent.span_id == root.context.span_id
    assert spans["call kitchen"].parent.span_id == root.context.span_id


def test_the_request_span_says_what_was_ordered(cafe):
    cafe.order(customer="C-1001", item="latte", milk="oat")
    attributes = by_name(cafe.spans())["POST /orders"].attributes
    assert attributes["cafe.item"] == "latte"
    assert attributes["cafe.milk"] == "oat"
    assert attributes["cafe.customer"] == "C-1001"  # fine on a span, though never on a metric
    assert attributes["http.response.status_code"] == 201


def test_the_slow_step_is_calling_the_kitchen(cafe):
    cafe.order(customer="C-1001", item="latte", milk="oat")
    spans = by_name(cafe.spans())
    took = {name: (span.end_time - span.start_time) / 1e6 for name, span in spans.items()}
    assert took["call kitchen"] > 300
    assert took["take payment"] < 100


def test_a_failed_order_marks_its_spans_as_errors(cafe):
    cafe.order(customer="C-1004", item="blueberry muffin")
    spans = by_name(cafe.spans())
    assert spans["call kitchen"].status.description == "the kitchen answered 500"
    assert spans["POST /orders"].status.description == "The kitchen couldn't make your order"
    assert spans["POST /orders"].status.is_ok is False
