"""Tests for the Monitoring with Prometheus & Grafana additions: metrics, JSON logs, traces, faults, the kitchen,
the pager and the traffic generator (app/telemetry.py, app/kitchen.py, app/pager.py, app/traffic.py)."""

import json
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import ClassVar

import pytest
from opentelemetry import trace
from opentelemetry.sdk.trace.export.in_memory_span_exporter import InMemorySpanExporter
from prometheus_client import REGISTRY

from app import kitchen, pager, telemetry, traffic
from app.main import create_app

SPANS = InMemorySpanExporter()
telemetry.setup_tracing("tests", exporter=SPANS)


def sample(name, **labels):
    return REGISTRY.get_sample_value(name, labels) or 0.0


@pytest.fixture(autouse=True)
def quiet_logs():
    SPANS.clear()
    yield
    telemetry.setup_logging("tests")


@pytest.fixture
def cafe(tmp_path):
    return create_app({"DATA_DIR": str(tmp_path), "TESTING": True}).test_client()


@pytest.fixture
def kitchen_server():
    """The kitchen app on a real port, so the café can call it over HTTP."""
    from werkzeug.serving import make_server

    server = make_server("127.0.0.1", 0, kitchen.create_app({"TESTING": True}), threaded=True)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    yield f"http://127.0.0.1:{server.server_port}"
    server.shutdown()


# ---- Metrics ---------------------------------------------------------------------------------------------------


def test_metrics_endpoint_is_prometheus_text(cafe):
    response = cafe.get("/metrics")
    assert response.status_code == 200
    assert response.mimetype == "text/plain"
    text = response.get_data(as_text=True)
    assert "# TYPE http_requests_total counter" in text
    assert "# TYPE http_request_duration_seconds histogram" in text
    assert "# TYPE http_requests_in_progress gauge" in text


def test_requests_are_counted_by_route_pattern_not_path(cafe):
    before = sample("http_requests_total", method="GET", route="/api/menu/<item_id>", status="200")
    cafe.get("/api/menu/tea")
    cafe.get("/api/menu/croissant")
    after = sample("http_requests_total", method="GET", route="/api/menu/<item_id>", status="200")
    assert after - before == 2


def test_unknown_paths_share_one_route_label(cafe):
    before = sample("http_requests_total", method="GET", route="unmatched", status="404")
    cafe.get("/no-such-page")
    cafe.get("/another-missing-page")
    assert sample("http_requests_total", method="GET", route="unmatched", status="404") - before == 2


def test_durations_go_in_the_histogram(cafe):
    before = sample("http_request_duration_seconds_count", method="GET", route="/")
    cafe.get("/")
    assert sample("http_request_duration_seconds_count", method="GET", route="/") - before == 1
    assert sample("http_request_duration_seconds_bucket", method="GET", route="/", le="+Inf") >= 1


def test_monitoring_routes_are_not_counted(cafe):
    before = sample("http_requests_total", method="GET", route="/metrics", status="200")
    cafe.get("/metrics")
    cafe.get("/healthz")
    assert sample("http_requests_total", method="GET", route="/metrics", status="200") == before
    assert sample("http_requests_in_progress") == 0


def test_orders_are_counted_by_item(cafe):
    before = sample("cafe_orders_total", item="tea")
    cafe.post("/orders", json={"item": "tea", "customer": "Sam"})
    assert sample("cafe_orders_total", item="tea") - before == 1


# ---- Logs ------------------------------------------------------------------------------------------------------


def test_no_request_logs_unless_json_is_asked_for(cafe, capsys):
    cafe.get("/")
    assert capsys.readouterr().out == ""


def test_json_logs_one_line_per_request(tmp_path, capsys):
    app = create_app({"DATA_DIR": str(tmp_path), "LOG_FORMAT": "json"})
    app.test_client().get("/api/menu/tea")
    lines = [json.loads(line) for line in capsys.readouterr().out.splitlines()]
    assert len(lines) == 1
    line = lines[0]
    assert line["level"] == "info"
    assert line["service"] == "cafe"
    assert line["msg"] == "request"
    assert line["route"] == "/api/menu/<item_id>"
    assert line["path"] == "/api/menu/tea"
    assert line["status"] == 200
    assert line["time"].endswith("Z")
    assert len(line["trace_id"]) == 32 and len(line["span_id"]) == 16


def test_json_logs_use_the_level_for_the_status(tmp_path, capsys):
    client = create_app({"DATA_DIR": str(tmp_path), "LOG_FORMAT": "json"}).test_client()
    client.get("/missing")
    client.post("/orders", json={"item": "cake", "customer": "Ali"})
    levels = [(line["msg"], line["level"]) for line in map(json.loads, capsys.readouterr().out.splitlines())]
    assert levels == [("request", "warning"), ("order placed", "info"), ("request", "info")]


def test_json_logs_go_to_a_file_too(tmp_path, capsys):
    log_file = tmp_path / "logs" / "cafe.log"
    create_app({"DATA_DIR": str(tmp_path), "LOG_FORMAT": "json", "LOG_FILE": str(log_file)}).test_client().get("/")
    assert capsys.readouterr().out.strip() == log_file.read_text(encoding="utf-8").strip()


# ---- Traces ----------------------------------------------------------------------------------------------------


def test_each_request_is_a_server_span(cafe):
    cafe.get("/api/menu/tea")
    (span,) = SPANS.get_finished_spans()
    assert span.name == "GET /api/menu/<item_id>"
    assert span.kind == trace.SpanKind.SERVER
    assert span.attributes["http.response.status_code"] == 200


def test_an_incoming_traceparent_is_continued(cafe):
    parent = "00-0af7651916cd43dd8448eb211c80319c-b7ad6b7169203331-01"
    cafe.get("/", headers={"traceparent": parent})
    (span,) = SPANS.get_finished_spans()
    assert format(span.context.trace_id, "032x") == "0af7651916cd43dd8448eb211c80319c"
    assert format(span.parent.span_id, "016x") == "b7ad6b7169203331"


def test_an_order_is_one_trace_across_the_cafe_and_the_kitchen(tmp_path, kitchen_server):
    client = create_app({"DATA_DIR": str(tmp_path), "KITCHEN_URL": kitchen_server}).test_client()
    response = client.post("/orders", json={"item": "toast", "customer": "Mei"})
    assert response.status_code == 201
    spans = {span.name: span for span in SPANS.get_finished_spans()}
    host = kitchen_server.removeprefix("http://")
    assert set(spans) == {"POST /orders", f"POST {host}/tickets", "POST /tickets", "make toast"}
    # Two services' spans: one trace, each the child of the one before. (Both run here under the "tests" resource.)
    assert len({span.context.trace_id for span in spans.values()}) == 1
    client_span = spans[f"POST {host}/tickets"]
    assert client_span.kind == trace.SpanKind.CLIENT
    assert client_span.parent.span_id == spans["POST /orders"].context.span_id
    assert spans["POST /tickets"].kind == trace.SpanKind.SERVER
    assert spans["POST /tickets"].parent.span_id == client_span.context.span_id
    assert spans["make toast"].parent.span_id == spans["POST /tickets"].context.span_id


def test_the_cafe_answers_502_when_the_kitchen_is_down(tmp_path):
    client = create_app({"DATA_DIR": str(tmp_path), "KITCHEN_URL": "http://127.0.0.1:9", "KITCHEN_TIMEOUT_SECONDS": 1})
    response = client.test_client().post("/orders", json={"item": "tea", "customer": "Sam"})
    assert response.status_code == 502
    assert response.get_json() == {"error": "the kitchen could not take the order"}
    assert not (tmp_path / "orders.json").exists()


def test_without_a_kitchen_orders_work_as_before(cafe):
    response = cafe.post("/orders", json={"item": "tea", "customer": "Sam"})
    assert response.status_code == 201
    assert set(response.get_json()) == {"id", "item", "customer", "placed_at"}


# ---- Faults ----------------------------------------------------------------------------------------------------


def test_the_fault_switch_is_off_unless_enabled(cafe):
    assert cafe.get("/faults").status_code == 404


def test_error_rate_fails_exactly_that_share_of_requests():
    faults = telemetry.Faults(error_rate=0.25)
    assert [faults.should_fail() for _ in range(8)] == [False, False, False, True] * 2


def test_faults_can_be_set_and_cleared(tmp_path):
    client = create_app({"DATA_DIR": str(tmp_path), "FAULTS_ENABLED": True}).test_client()
    assert client.get("/faults").get_json() == {"delay_seconds": 0.0, "error_rate": 0.0}
    assert client.put("/faults", json={"error_rate": 0.5}).get_json() == {"delay_seconds": 0.0, "error_rate": 0.5}
    assert sample("fault_error_rate") == 0.5
    assert [client.get("/").status_code for _ in range(4)] == [200, 500, 200, 500]
    assert client.put("/faults", json={"error_rate": 2}).status_code == 400
    assert client.delete("/faults").get_json() == {"delay_seconds": 0.0, "error_rate": 0.0}
    assert client.get("/").status_code == 200


def test_a_delay_shows_up_in_the_histogram_and_the_trace(tmp_path):
    client = create_app({"DATA_DIR": str(tmp_path), "FAULTS_ENABLED": True}).test_client()
    client.put("/faults", json={"delay_seconds": 0.3})
    before = sample("http_request_duration_seconds_bucket", method="GET", route="/", le="0.25")
    count_before = sample("http_request_duration_seconds_count", method="GET", route="/")
    SPANS.clear()
    client.get("/")
    assert sample("http_request_duration_seconds_count", method="GET", route="/") - count_before == 1
    assert sample("http_request_duration_seconds_bucket", method="GET", route="/", le="0.25") == before
    assert "fault: delay" in [span.name for span in SPANS.get_finished_spans()]


# ---- The kitchen -----------------------------------------------------------------------------------------------


def test_the_kitchen_makes_tickets():
    client = kitchen.create_app({"TESTING": True}).test_client()
    assert client.post("/tickets", json={"item": "tea"}).get_json() == {"ticket": 1, "item": "tea"}
    assert client.post("/tickets", json={"item": "cake"}).get_json() == {"ticket": 2, "item": "cake"}
    assert client.post("/tickets", json={"item": "soup"}).status_code == 400
    assert client.get("/healthz").get_json() == {"status": "ok"}
    assert "kitchen_tickets_total" in client.get("/metrics").get_data(as_text=True)


def test_the_kitchen_logs_as_kitchen(capsys):
    kitchen.create_app({"LOG_FORMAT": "json"}).test_client().post("/tickets", json={"item": "tea"})
    services = {json.loads(line)["service"] for line in capsys.readouterr().out.splitlines()}
    assert services == {"kitchen"}


# ---- The pager -------------------------------------------------------------------------------------------------


def test_the_pager_prints_one_line_per_alert(capsys):
    client = pager.create_app().test_client()
    notification = {
        "receiver": "kitchen-pager",
        "alerts": [
            {
                "status": "firing",
                "labels": {"alertname": "KitchenSlow", "service": "kitchen", "severity": "ticket"},
                "annotations": {"summary": "The kitchen is slow"},
            },
            {"status": "resolved", "labels": {"alertname": "TargetDown"}, "annotations": {}},
        ],
    }
    assert client.post("/alerts", json=notification).get_json() == {"received": 2}
    expected = [
        "[kitchen-pager] FIRING KitchenSlow (service=kitchen, severity=ticket): The kitchen is slow",
        "[kitchen-pager] RESOLVED TargetDown",
    ]
    assert capsys.readouterr().out.splitlines() == expected
    assert client.get("/alerts").get_json() == {"alerts": expected}


# ---- The traffic generator -------------------------------------------------------------------------------------


class _Recorder(BaseHTTPRequestHandler):
    seen: ClassVar[list[str]] = []

    def _answer(self):
        length = int(self.headers.get("Content-Length") or 0)
        self.rfile.read(length)
        self.seen.append(f"{self.command} {self.path}")
        status = 201 if self.command == "POST" else 404 if "specials" in self.path else 200
        self.send_response(status)
        self.send_header("Content-Length", "2")
        self.end_headers()
        self.wfile.write(b"{}")

    do_GET = do_POST = do_DELETE = _answer

    def log_message(self, *args):
        pass


def test_traffic_sends_a_mix_of_visits(capsys):
    server = ThreadingHTTPServer(("127.0.0.1", 0), _Recorder)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        url = f"http://127.0.0.1:{server.server_port}"
        assert traffic.main(["--url", url, "--rate", "0", "--count", "60", "--seed", "1"]) == 0
    finally:
        server.shutdown()
    kinds = {line.split(" ")[0] + " " + line.split(" ")[1].split("/")[1] for line in _Recorder.seen}
    assert {"GET ", "GET api", "POST orders"} <= kinds
    out = capsys.readouterr().out.splitlines()
    assert out[0] == f"sending about 0 requests a second to {url}"
    assert out[-1].startswith("sent 60 requests: ")


def test_traffic_counts_no_answer_when_the_cafe_is_down():
    assert traffic.send("http://127.0.0.1:9", "GET", "/", timeout=1) == 0
