import pathlib

from opentelemetry.sdk.resources import Resource

from cafe import telemetry


def by_name(spans):
    return {span.name: span for span in spans}


def test_request_spans_use_the_http_semantic_conventions(cafe):
    cafe.order(customer="C-1001", item="tea")
    spans = by_name(cafe.spans())
    assert dict(spans["POST /orders"].attributes).items() >= {
        "http.request.method": "POST",
        "http.route": "/orders",
        "url.path": "/orders",
        "http.response.status_code": 201,
    }.items()
    call = spans["call kitchen"].attributes
    assert call["url.full"] == f"{cafe.kitchen_url}/tickets"
    assert call["server.address"] == "127.0.0.1"
    assert call["http.response.status_code"] == 200
    assert spans["POST /tickets"].attributes["http.route"] == "/tickets"


def test_a_failure_says_what_kind_of_error_it_was(cafe):
    cafe.order(customer="C-1004", item="blueberry muffin")
    spans = by_name(cafe.spans())
    assert spans["POST /tickets"].attributes["error.type"] == "KeyError"
    assert spans["call kitchen"].attributes["error.type"] == "500"


def test_only_telemetry_py_uses_the_sdk():
    # The services use the OpenTelemetry API only, so swapping exporters never touches them.
    users = sorted(path.name for path in pathlib.Path("cafe").glob("*.py") if "opentelemetry.sdk" in path.read_text())
    assert users == ["telemetry.py"]


def test_the_resource_names_the_service_and_its_version(monkeypatch):
    monkeypatch.setenv("OTEL_RESOURCE_ATTRIBUTES", "deployment.environment.name=laptop")
    resource = Resource.create({"service.name": "orders", "service.version": telemetry.VERSION})
    assert resource.attributes["service.name"] == "orders"
    assert resource.attributes["service.version"] == "1.0.0"
    assert resource.attributes["deployment.environment.name"] == "laptop"
