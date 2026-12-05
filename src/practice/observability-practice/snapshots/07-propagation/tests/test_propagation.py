import json
import urllib.request


def by_name(spans):
    return {span.name: span for span in spans}


def test_the_kitchen_spans_join_the_orders_trace(cafe):
    cafe.order(customer="C-1001", item="latte", milk="oat")
    spans = by_name(cafe.spans())
    assert len({span.context.trace_id for span in spans.values()}) == 1
    # The Kitchen's request span is a child of the Orders service's "call kitchen" span, in another service.
    assert spans["POST /tickets"].parent.span_id == spans["call kitchen"].context.span_id
    assert spans["POST /tickets"].parent.is_remote
    assert spans["fetch oat milk"].parent.span_id == spans["POST /tickets"].context.span_id


def test_the_slow_step_inside_the_kitchen_is_fetching_oat_milk(cafe):
    cafe.order(customer="C-1001", item="latte", milk="oat")
    kitchen_steps = [span for span in cafe.spans() if span.instrumentation_scope.name == "cafe.kitchen"]
    slowest = max(kitchen_steps[:-1], key=lambda span: span.end_time - span.start_time)  # all but POST /tickets
    assert slowest.name == "fetch oat milk"


def test_a_traceparent_header_chooses_the_trace(cafe):
    request = urllib.request.Request(
        f"{cafe.kitchen_url}/tickets",
        data=json.dumps({"order": 1, "item": "tea"}).encode(),
        headers={"traceparent": "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01"},
        method="POST",
    )
    urllib.request.urlopen(request).close()
    ticket = by_name(cafe.spans())["POST /tickets"]
    assert f"{ticket.context.trace_id:032x}" == "4bf92f3577b34da6a3ce929d0e0e4736"
    assert f"{ticket.parent.span_id:016x}" == "00f067aa0ba902b7"


def test_the_failing_step_records_the_exception(cafe):
    cafe.order(customer="C-1004", item="blueberry muffin")
    spans = by_name(cafe.spans())
    cabinet = spans["take from cabinet"]
    assert not cabinet.status.is_ok
    assert cabinet.events[0].name == "exception"
    assert cabinet.events[0].attributes["exception.type"] == "KeyError"
    assert spans["POST /tickets"].status.description == "KeyError: 'blueberry muffin'"


def test_every_log_line_says_which_trace_it_belongs_to(cafe, lines):
    cafe.order(customer="C-1004", item="blueberry muffin")
    root = by_name(cafe.spans())["POST /orders"]
    trace_id = f"{root.context.trace_id:032x}"
    assert {line["trace_id"] for line in lines()} == {trace_id}
    assert {line["message"] for line in lines()} == {"ticket failed", "kitchen couldn't make the order"}
