import pytest
from cafe.app import PUBLIC, app
from fastapi.routing import APIRoute
from fastapi.testclient import TestClient

client = TestClient(app)

# Every endpoint the API has, found by looking at the app itself, so a new one is checked as soon as it's added.
ENDPOINTS = [
    (method, route.path) for route in app.routes if isinstance(route, APIRoute) for method in sorted(route.methods)
]


def login(email="sam@example.com", password="sunshine1"):
    token = client.post("/login", json={"email": email, "password": password}).json()["token"]
    return {"Authorization": f"Bearer {token}"}


@pytest.mark.parametrize("method, path", [e for e in ENDPOINTS if e[1] not in PUBLIC])
def test_every_endpoint_needs_a_login_unless_it_is_public(method, path):
    response = client.request(method, path.replace("{order_id}", "2"))
    assert response.status_code == 401


def test_only_the_menu_and_login_are_public():
    assert PUBLIC == {"/menu", "/menu/search", "/login"}


def test_a_receipt_needs_a_login():
    assert client.get("/orders/2/receipt").status_code == 401


def test_a_customer_cannot_read_someone_elses_receipt():
    response = client.get("/orders/2/receipt", headers=login())
    assert response.status_code == 404
    assert "Priya" not in response.text


@pytest.mark.parametrize("path", ["/menu", "/orders/99", "/kitchen"])
def test_every_answer_has_safe_headers(path):
    headers = client.get(path, headers=login()).headers
    assert headers["X-Content-Type-Options"] == "nosniff"
    assert headers["X-Frame-Options"] == "DENY"
    assert headers["Content-Security-Policy"] == "default-src 'none'; frame-ancestors 'none'"
    assert headers["Cache-Control"] == "no-store"
