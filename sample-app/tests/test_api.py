"""Tests for the café's /api/, which the HTTP & curl Course's Terminal Labs call (run with `pytest` in sample-app/)."""

from __future__ import annotations

import base64
import csv
import io
from pathlib import Path

import pytest

from app.api import MENU_ITEMS
from app.main import create_app

LOCALHOST_3000 = "http://localhost:3000"


@pytest.fixture
def app(tmp_path):
    return create_app({"DATA_DIR": str(tmp_path), "TESTING": True})


@pytest.fixture
def client(app):
    return app.test_client()


def place(client, item="flat-white", customer="Sam", **extra):
    return client.post("/api/orders", json={"item": item, "customer": customer, **extra})


def basic(user, password):
    return {"Authorization": "Basic " + base64.b64encode(f"{user}:{password}".encode()).decode()}


def assert_error(response, status, message_part=""):
    assert response.status_code == status
    assert response.mimetype == "application/json"
    body = response.get_json()
    assert body["status"] == status
    assert message_part in body["message"]
    return body


# ---- Existing routes are unchanged ---------------------------------------------------------------------------


def test_existing_routes_are_untouched(client):
    response = client.get("/healthz")
    assert response.get_data() == b'{"status":"ok"}\n'
    assert "Vary" not in response.headers
    assert client.get("/orders").get_json() == {"orders": []}
    # A 404 outside /api/ is still Flask's own HTML page.
    missing = client.get("/no-such-page")
    assert missing.status_code == 404
    assert missing.mimetype == "text/html"


def test_api_orders_are_separate_from_the_original_orders(client):
    place(client)
    assert client.get("/orders").get_json() == {"orders": []}


# ---- Index, JSON style -------------------------------------------------------------------------------------


@pytest.mark.parametrize("path", ["/api", "/api/"])
def test_index_lists_the_links(client, path):
    response = client.get(path)
    assert response.status_code == 200
    assert response.get_json()["links"]["menu"] == "/api/menu"


def test_json_is_pretty_utf8_and_ends_with_a_newline(client):
    response = client.get("/api/")
    text = response.get_data(as_text=True)
    assert text.startswith('{\n  "cafe": "Learn Café"')
    assert text.endswith("}\n")
    assert response.headers["Content-Type"] == "application/json"


# ---- Methods and status codes --------------------------------------------------------------------------------


def test_post_creates_an_order_with_201_and_location(client):
    response = place(client, quantity=2)
    assert response.status_code == 201
    assert response.headers["Location"] == "/api/orders/1"
    assert response.get_json() == {
        "id": 1,
        "item": "flat-white",
        "quantity": 2,
        "customer": "Sam",
        "status": "placed",
        "total_pence": 640,
    }
    assert place(client, item="tea", customer="Ali").headers["Location"] == "/api/orders/2"


def test_get_lists_and_fetches_orders(client):
    place(client)
    place(client, item="tea", customer="Ali")
    assert [o["customer"] for o in client.get("/api/orders").get_json()["orders"]] == ["Sam", "Ali"]
    assert client.get("/api/orders/2").get_json()["item"] == "tea"
    assert_error(client.get("/api/orders/99"), 404, "There is no order 99")


def test_orders_can_be_filtered_by_status(client):
    place(client)
    place(client, customer="Ali")
    client.patch("/api/orders/2", json={"status": "ready"})
    assert [o["id"] for o in client.get("/api/orders?status=ready").get_json()["orders"]] == [2]
    assert_error(client.get("/api/orders?status=lost"), 400, "status must be one of")


def test_head_sends_headers_but_no_body(client):
    response = client.head("/api/menu")
    assert response.status_code == 200
    assert response.get_data() == b""
    assert int(response.headers["Content-Length"]) > 0


def test_put_replaces_the_whole_order(client):
    place(client, quantity=3)
    response = client.put("/api/orders/1", json={"item": "tea", "quantity": 1, "customer": "Sam"})
    assert response.status_code == 200
    assert response.get_json()["total_pence"] == 250
    # Every field is needed: PUT doesn't keep the old ones.
    assert_error(client.put("/api/orders/1", json={"item": "tea"}), 422, "Missing field(s): quantity, customer")
    assert_error(client.put("/api/orders/1", json={"item": "tea", "quantity": 1, "customer": "Sam", "status": "ready"}), 422)
    assert_error(client.put("/api/orders/9", json={"item": "tea", "quantity": 1, "customer": "Sam"}), 404)


def test_patch_changes_only_what_is_sent(client):
    place(client)
    response = client.patch("/api/orders/1", json={"quantity": 2})
    assert response.status_code == 200
    assert response.get_json()["item"] == "flat-white"
    assert response.get_json()["quantity"] == 2
    merge = client.patch(
        "/api/orders/1", data='{"customer": "Sam P"}', headers={"Content-Type": "application/merge-patch+json"}
    )
    assert merge.get_json()["customer"] == "Sam P"
    assert_error(client.patch("/api/orders/1", json={}), 422, "at least one field")
    assert_error(client.patch("/api/orders/9", json={"quantity": 1}), 404)


def test_delete_cancels_with_204_and_again_gives_404(client):
    place(client)
    response = client.delete("/api/orders/1")
    assert response.status_code == 204
    assert response.get_data() == b""
    assert "Content-Type" not in response.headers
    assert_error(client.delete("/api/orders/1"), 404)


def test_a_started_order_conflicts_409(client):
    place(client)
    assert client.patch("/api/orders/1", json={"status": "preparing"}).status_code == 200
    assert_error(client.patch("/api/orders/1", json={"quantity": 2}), 409, "already preparing")
    assert_error(client.put("/api/orders/1", json={"item": "tea", "quantity": 1, "customer": "Sam"}), 409)
    assert_error(client.delete("/api/orders/1"), 409, "can't be cancelled")
    assert client.patch("/api/orders/1", json={"status": "ready"}).status_code == 200
    assert_error(client.patch("/api/orders/1", json={"status": "placed"}), 409, "can't go back")


@pytest.mark.parametrize(
    "body, message",
    [
        ({"item": "pizza", "customer": "Sam"}, "item must be one of"),
        ({"item": "tea"}, "Missing field(s): customer"),
        ({"item": "tea", "customer": "  "}, "customer must be"),
        ({"item": "tea", "customer": "Sam", "quantity": 0}, "quantity must be"),
        ({"item": "tea", "customer": "Sam", "quantity": 11}, "quantity must be"),
        ({"item": "tea", "customer": "Sam", "quantity": "2"}, "quantity must be"),
        ({"item": "tea", "customer": "Sam", "quantity": True}, "quantity must be"),
        ({"item": "tea", "customer": "Sam", "size": "large"}, "Unknown field(s): size"),
        ({"item": "tea", "customer": "Sam", "status": "ready"}, "always start as placed"),
    ],
)
def test_well_formed_but_wrong_orders_get_422(client, body, message):
    assert_error(client.post("/api/orders", json=body), 422, message)


def test_broken_json_gets_400_and_a_non_object_422(client):
    headers = {"Content-Type": "application/json"}
    assert_error(client.post("/api/orders", data='{"item": "tea",', headers=headers), 400, "not valid JSON")
    assert_error(client.post("/api/orders", data="", headers=headers), 422, "must be a JSON object")
    assert_error(client.post("/api/orders", data='["tea"]', headers=headers), 422, "must be a JSON object")


@pytest.mark.parametrize(
    "content_type", [None, "application/x-www-form-urlencoded", "text/plain", "application/xml"]
)
def test_the_wrong_content_type_gets_415(client, content_type):
    headers = {"Content-Type": content_type} if content_type else {}
    response = client.post("/api/orders", data='{"item": "tea", "customer": "Sam"}', headers=headers)
    assert_error(response, 415, "Send application/json")
    assert response.headers["Accept"] == "application/json"
    put = client.put("/api/orders/1", data="item=tea", headers=headers)
    assert put.status_code == 415


def test_json_with_a_charset_is_still_json(client):
    response = client.post(
        "/api/orders",
        data='{"item": "cafe-au-lait", "customer": "Zoë"}'.encode(),
        headers={"Content-Type": "application/json; charset=utf-8"},
    )
    assert response.status_code == 201
    assert response.get_json()["customer"] == "Zoë"


def test_a_method_the_route_does_not_have_gets_405_with_allow(client):
    response = client.delete("/api/menu")
    assert_error(response, 405, "DELETE isn't allowed on /api/menu")
    assert set(response.headers["Allow"].split(", ")) == {"GET", "HEAD", "OPTIONS"}


def test_options_lists_the_allowed_methods(client):
    response = client.options("/api/orders/1")
    assert response.status_code == 200
    assert set(response.headers["Allow"].split(", ")) == {"GET", "HEAD", "PUT", "PATCH", "DELETE", "OPTIONS"}
    assert "Content-Type" not in response.headers


def test_unknown_api_paths_get_json_404(client):
    assert_error(client.get("/api/no-such-thing"), 404, "There is nothing at /api/no-such-thing")


def test_the_report_fails_with_a_500_that_hides_the_details(client, caplog):
    response = client.get("/api/reports/today")
    body = assert_error(response, 500, "Something went wrong")
    assert "deliberate bug" not in response.get_data(as_text=True)
    assert "Traceback" not in response.get_data(as_text=True)
    assert set(body) == {"status", "error", "message"}
    assert "deliberate bug" in caplog.text


# ---- Redirects ---------------------------------------------------------------------------------------------------


@pytest.mark.parametrize(
    "method, path, status, location",
    [
        ("GET", "/api/coffee-menu", 301, "/api/menu"),
        ("GET", "/api/special", 302, "/api/menu/carrot-cake"),
        ("POST", "/api/checkout", 307, "/api/orders"),
        ("POST", "/api/order", 308, "/api/orders"),
        ("GET", "/api/order", 308, "/api/orders"),
    ],
)
def test_redirects(client, method, path, status, location):
    response = client.open(path, method=method)
    assert response.status_code == status
    assert response.headers["Location"] == location
    assert response.get_json()["location"] == location


def test_a_redirect_keeps_the_query_string(client):
    assert client.get("/api/coffee-menu?x=1").headers["Location"] == "/api/menu?x=1"


@pytest.mark.parametrize("path, status", [("/api/checkout", 307), ("/api/order", 308)])
def test_307_and_308_keep_the_post_and_its_body(client, path, status):
    response = client.post(path, json={"item": "tea", "customer": "Sam"}, follow_redirects=True)
    assert [r.status_code for r in response.history] == [status]
    assert response.status_code == 201
    assert response.request.method == "POST"
    assert response.get_json()["item"] == "tea"


def test_following_301_lands_on_the_menu(client):
    response = client.get("/api/coffee-menu", follow_redirects=True)
    assert response.status_code == 200
    assert response.request.path == "/api/menu"


# ---- Content negotiation and character encoding ------------------------------------------------------------


def test_the_menu_is_json_by_default(client):
    for headers in ({}, {"Accept": "*/*"}, {"Accept": "application/json"}):
        response = client.get("/api/menu", headers=headers)
        assert response.headers["Content-Type"] == "application/json"
        assert response.get_json()["items"] == list(MENU_ITEMS)


def test_the_menu_as_plain_text_says_utf8(client):
    response = client.get("/api/menu", headers={"Accept": "text/plain"})
    assert response.headers["Content-Type"] == "text/plain; charset=utf-8"
    text = response.get_data().decode("utf-8")
    assert "Café au lait            £3.10" in text
    assert "Crème brûlée" in text
    assert "£".encode() in response.get_data()  # two bytes in UTF-8: C2 A3


def test_the_menu_as_csv(client):
    response = client.get("/api/menu", headers={"Accept": "text/csv"})
    assert response.headers["Content-Type"] == "text/csv; charset=utf-8"
    assert response.get_data(as_text=True).startswith("id,name,category,price_pence\r\n")
    rows = list(csv.DictReader(io.StringIO(response.get_data(as_text=True))))
    assert rows[1] == {"id": "cafe-au-lait", "name": "Café au lait", "category": "drinks", "price_pence": "310"}


@pytest.mark.parametrize(
    "accept, mimetype",
    [
        ("text/*", "text/plain"),
        ("text/csv, */*;q=0.1", "text/csv"),
        ("application/xml, text/csv;q=0.5", "text/csv"),
        ("text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", "application/json"),
    ],
)
def test_accept_quality_values_choose_the_format(client, accept, mimetype):
    assert client.get("/api/menu", headers={"Accept": accept}).mimetype == mimetype


def test_nothing_acceptable_gets_406(client):
    response = client.get("/api/menu", headers={"Accept": "image/png"})
    body = assert_error(response, 406)
    assert body["available"] == ["application/json", "text/plain", "text/csv"]
    assert_error(client.get("/api/menu/tea", headers={"Accept": "text/csv"}), 406)


def test_a_menu_item(client):
    response = client.get("/api/menu/creme-brulee")
    assert response.get_json() == {"id": "creme-brulee", "name": "Crème brûlée", "category": "food", "price_pence": 450}
    assert "ETag" in response.headers
    assert_error(client.get("/api/menu/pizza"), 404, "There is no 'pizza' on the menu")


# ---- Caching and conditional requests ------------------------------------------------------------------------


def test_the_menu_can_be_cached(client):
    response = client.get("/api/menu")
    assert response.headers["Cache-Control"] == "public, max-age=300"
    assert response.headers["Last-Modified"] == "Tue, 01 Dec 2026 09:00:00 GMT"
    assert response.headers["ETag"].startswith('"') and len(response.headers["ETag"]) == 18
    assert response.headers["Expires"].endswith(" GMT")
    assert set(response.headers["Vary"].split(", ")) == {"Accept", "Origin"}


def test_the_etag_is_stable_and_differs_per_format(client):
    json_tag = client.get("/api/menu").headers["ETag"]
    assert client.get("/api/menu").headers["ETag"] == json_tag
    assert client.get("/api/menu", headers={"Accept": "text/csv"}).headers["ETag"] != json_tag


def test_if_none_match_gets_304_with_no_body(client):
    etag = client.get("/api/menu").headers["ETag"]
    response = client.get("/api/menu", headers={"If-None-Match": etag})
    assert response.status_code == 304
    assert response.get_data() == b""
    assert response.headers["ETag"] == etag
    assert response.headers["Cache-Control"] == "public, max-age=300"
    assert "Content-Type" not in response.headers
    assert client.get("/api/menu", headers={"If-None-Match": '"stale"'}).status_code == 200


def test_if_modified_since(client):
    assert client.get("/api/menu", headers={"If-Modified-Since": "Tue, 01 Dec 2026 09:00:00 GMT"}).status_code == 304
    assert client.get("/api/menu", headers={"If-Modified-Since": "Mon, 30 Nov 2026 09:00:00 GMT"}).status_code == 200


def test_orders_must_be_revalidated_and_their_etag_changes(client):
    place(client)
    response = client.get("/api/orders")
    assert response.headers["Cache-Control"] == "no-cache"
    etag = response.headers["ETag"]
    assert client.get("/api/orders", headers={"If-None-Match": etag}).status_code == 304
    place(client, customer="Ali")
    assert client.get("/api/orders", headers={"If-None-Match": etag}).status_code == 200
    one = client.get("/api/orders/1")
    assert client.get("/api/orders/1", headers={"If-None-Match": one.headers["ETag"]}).status_code == 304


# ---- Cookies and a session -----------------------------------------------------------------------------------


def sign_in(client, member="sam", pin="1234"):
    return client.post("/api/loyalty/sign-in", json={"member": member, "pin": pin})


def test_sign_in_sets_a_careful_cookie(client):
    response = sign_in(client)
    assert response.status_code == 200
    assert response.get_json() == {"member": "Sam", "signed_in": True}
    assert response.headers["Cache-Control"] == "no-store"
    cookie = response.headers["Set-Cookie"]
    assert cookie.startswith("cafe_session=")
    for attribute in ("HttpOnly", "Path=/api", "Max-Age=3600", "SameSite=Lax", "Expires="):
        assert attribute in cookie
    assert "Secure" not in cookie


def test_the_cookie_can_be_secure(tmp_path):
    client = create_app({"DATA_DIR": str(tmp_path), "CAFE_COOKIE_SECURE": True}).test_client()
    assert "; Secure" in sign_in(client).headers["Set-Cookie"]


def test_every_setting_is_read_from_the_environment(tmp_path, monkeypatch):
    # Guards against a name Flask already uses (Flask's SESSION_COOKIE_SECURE would silently win).
    values = {
        "CORS_ALLOWED_ORIGINS": "http://a.test",
        "CAFE_API_KEY": "k",
        "CAFE_BARISTA_PASSWORD": "b",
        "CAFE_MANAGER_PASSWORD": "m",
        "CAFE_KITCHEN_TOKEN": "t",
        "CAFE_SESSION_SECRET": "s",
        "CAFE_COOKIE_SECURE": "true",
        "COFFEE_MACHINE_FAILURES": "7",
        "PARTNER_RATE_LIMIT": "8",
        "PARTNER_RATE_WINDOW": "9",
    }
    for name, value in values.items():
        monkeypatch.setenv(name, value)
    config = create_app({"DATA_DIR": str(tmp_path)}).config
    assert {name: str(config[name]) for name in values} == {**values, "CAFE_COOKIE_SECURE": "True"}
    assert "; Secure" in sign_in(create_app({"DATA_DIR": str(tmp_path)}).test_client()).headers["Set-Cookie"]


def test_session_ids_are_the_same_on_a_fresh_cafe_but_differ_per_sign_in(tmp_path):
    first = sign_in(create_app({"DATA_DIR": str(tmp_path / "a")}).test_client()).headers["Set-Cookie"]
    again = sign_in(create_app({"DATA_DIR": str(tmp_path / "b")}).test_client()).headers["Set-Cookie"]
    assert first.split(";")[0] == again.split(";")[0]
    client = create_app({"DATA_DIR": str(tmp_path / "c")}).test_client()
    assert sign_in(client).headers["Set-Cookie"] != sign_in(client).headers["Set-Cookie"]
    other_secret = create_app({"DATA_DIR": str(tmp_path / "d"), "CAFE_SESSION_SECRET": "x"}).test_client()
    assert sign_in(other_secret).headers["Set-Cookie"].split(";")[0] != first.split(";")[0]


@pytest.mark.parametrize("member, pin", [("sam", "0000"), ("nobody", "1234"), ("", "")])
def test_a_wrong_pin_gets_401(client, member, pin):
    response = sign_in(client, member, pin)
    assert_error(response, 401, "don't match")
    assert response.headers["WWW-Authenticate"].startswith("Cookie ")
    assert "Set-Cookie" not in response.headers


def test_the_basket_needs_the_session_cookie(client):
    response = client.get("/api/basket")
    assert_error(response, 401, "Sign in first")
    assert 'cookie-name="cafe_session"' in response.headers["WWW-Authenticate"]
    assert client.post("/api/basket", json={"item": "tea"}).status_code == 401
    assert client.delete("/api/basket").status_code == 401
    assert client.get("/api/loyalty/me").status_code == 401


def test_a_session_keeps_a_basket(client):
    sign_in(client)
    assert client.get("/api/loyalty/me").get_json() == {"member": "Sam", "signed_in": True}
    client.post("/api/basket", json={"item": "croissant"})
    response = client.post("/api/basket", json={"item": "flat-white", "quantity": 2})
    assert response.status_code == 200
    assert response.headers["Cache-Control"] == "no-store"
    assert response.get_json() == {
        "member": "Sam",
        "items": [{"item": "croissant", "quantity": 1}, {"item": "flat-white", "quantity": 2}],
        "total_pence": 920,
    }
    assert client.get("/api/basket").get_json()["total_pence"] == 920
    assert_error(client.post("/api/basket", json={"item": "pizza"}), 422)
    assert_error(client.post("/api/basket", json={"item": "tea", "customer": "Sam"}), 422)
    assert client.post("/api/basket", data="item=tea").status_code == 415
    assert client.delete("/api/basket").status_code == 204
    assert client.get("/api/basket").get_json()["items"] == []


def test_each_member_has_their_own_basket(app):
    sam, ali = app.test_client(), app.test_client()
    sign_in(sam)
    sign_in(ali, "ali", "2468")
    sam.post("/api/basket", json={"item": "tea"})
    assert ali.get("/api/basket").get_json() == {"member": "Ali", "items": [], "total_pence": 0}


def test_a_forged_cookie_is_not_a_session(client):
    client.set_cookie("cafe_session", "0" * 32, path="/api")
    assert client.get("/api/basket").status_code == 401


def test_sign_out_clears_the_cookie_and_ends_the_session(client):
    session = sign_in(client).headers["Set-Cookie"].split(";")[0].split("=", 1)[1]
    response = client.post("/api/loyalty/sign-out")
    assert response.status_code == 204
    cookie = response.headers["Set-Cookie"]
    assert cookie.startswith("cafe_session=;")
    assert "Max-Age=0" in cookie and "Path=/api" in cookie
    assert client.get("/api/basket").status_code == 401
    # Even a client that kept the old cookie is signed out: the server forgot the session.
    client.set_cookie("cafe_session", session, path="/api")
    assert client.get("/api/basket").status_code == 401


def test_a_session_expires(client, monkeypatch):
    sign_in(client)
    import app.api as api_module

    later = api_module.time.time() + 3601
    monkeypatch.setattr(api_module.time, "time", lambda: later)
    assert client.get("/api/basket").status_code == 401


# ---- CORS ------------------------------------------------------------------------------------------------------


def test_an_allowed_origin_may_read_the_answer(client):
    response = client.get("/api/menu", headers={"Origin": LOCALHOST_3000})
    assert response.headers["Access-Control-Allow-Origin"] == LOCALHOST_3000
    assert response.headers["Access-Control-Allow-Credentials"] == "true"
    assert "ETag" in response.headers["Access-Control-Expose-Headers"]
    assert "Origin" in response.headers["Vary"]


def test_another_origin_gets_no_cors_headers(client):
    response = client.get("/api/menu", headers={"Origin": "http://localhost:5173"})
    assert response.status_code == 200  # the café still answers: it's the browser that blocks
    assert "Access-Control-Allow-Origin" not in response.headers
    assert "Origin" in response.headers["Vary"]


def test_a_preflight_from_an_allowed_origin(client):
    response = client.options(
        "/api/orders/1",
        headers={
            "Origin": LOCALHOST_3000,
            "Access-Control-Request-Method": "PATCH",
            "Access-Control-Request-Headers": "content-type",
        },
    )
    assert response.status_code == 204
    assert response.get_data() == b""
    assert "Content-Type" not in response.headers
    assert response.headers["Access-Control-Allow-Origin"] == LOCALHOST_3000
    assert "PATCH" in response.headers["Access-Control-Allow-Methods"]
    assert "Content-Type" in response.headers["Access-Control-Allow-Headers"]
    assert "X-API-Key" in response.headers["Access-Control-Allow-Headers"]
    assert response.headers["Access-Control-Max-Age"] == "600"
    assert response.headers["Access-Control-Allow-Credentials"] == "true"


def test_a_preflight_from_a_blocked_origin(client):
    response = client.options(
        "/api/orders", headers={"Origin": "http://localhost:5173", "Access-Control-Request-Method": "POST"}
    )
    assert response.status_code == 204
    assert not [h for h in response.headers.keys() if h.startswith("Access-Control-")]


def test_cors_origins_come_from_the_setting(tmp_path, monkeypatch):
    monkeypatch.setenv("CORS_ALLOWED_ORIGINS", "http://localhost:3000, http://localhost:5173/")
    client = create_app({"DATA_DIR": str(tmp_path)}).test_client()
    response = client.get("/api/menu", headers={"Origin": "http://localhost:5173"})
    assert response.headers["Access-Control-Allow-Origin"] == "http://localhost:5173"


def test_a_wildcard_origin_never_shares_credentials(tmp_path):
    client = create_app({"DATA_DIR": str(tmp_path), "CORS_ALLOWED_ORIGINS": "*"}).test_client()
    response = client.get("/api/menu", headers={"Origin": "https://anywhere.example"})
    assert response.headers["Access-Control-Allow-Origin"] == "*"
    assert "Access-Control-Allow-Credentials" not in response.headers


def test_cors_headers_stay_out_of_the_original_routes(client):
    response = client.get("/healthz", headers={"Origin": LOCALHOST_3000})
    assert "Access-Control-Allow-Origin" not in response.headers


# ---- Authentication ----------------------------------------------------------------------------------------------


def test_the_partner_api_key(client):
    missing = client.get("/api/partner/orders")
    assert_error(missing, 401, "X-API-Key")
    assert missing.headers["WWW-Authenticate"].startswith("ApiKey ")
    assert_error(client.get("/api/partner/orders", headers={"X-API-Key": "guess"}), 401, "isn't valid")
    place(client)
    client.patch("/api/orders/1", json={"status": "ready"})
    response = client.get("/api/partner/orders", headers={"X-API-Key": "partner-key-123"})
    assert response.status_code == 200
    assert [o["id"] for o in response.get_json()["orders"]] == [1]
    assert response.headers["X-RateLimit-Limit"] == "5"
    assert response.headers["X-RateLimit-Remaining"] == "4"


def test_the_partner_is_rate_limited(client, monkeypatch):
    import app.api as api_module

    now = [1_000_000.0]
    monkeypatch.setattr(api_module.time, "time", lambda: now[0])
    key = {"X-API-Key": "partner-key-123"}
    statuses = [client.get("/api/partner/orders", headers=key).status_code for _ in range(6)]
    assert statuses == [200, 200, 200, 200, 200, 429]
    now[0] += 10
    response = client.get("/api/partner/orders", headers=key)
    assert_error(response, 429, "Only 5 requests every 30 seconds")
    assert response.headers["Retry-After"] == "20"
    assert response.headers["X-RateLimit-Remaining"] == "0"
    now[0] += 20
    assert client.get("/api/partner/orders", headers=key).status_code == 200


@pytest.mark.parametrize("path", ["/api/staff/rota", "/api/staff/takings"])
def test_staff_routes_need_basic_auth(client, path):
    for headers in ({}, basic("barista", "wrong"), basic("nobody", "espresso"), {"Authorization": "Basic !!!"}):
        response = client.get(path, headers=headers)
        assert_error(response, 401, "Basic auth")
        assert response.headers["WWW-Authenticate"] == 'Basic realm="Learn Cafe staff", charset="UTF-8"'


def test_a_barista_sees_the_rota_but_not_the_takings(client):
    rota = client.get("/api/staff/rota", headers=basic("barista", "espresso"))
    assert rota.status_code == 200
    assert rota.get_json()["rota"][0] == {"day": "Monday", "barista": "Priya", "manager": "Tom"}
    assert_error(client.get("/api/staff/takings", headers=basic("barista", "espresso")), 403, "only the manager")


def test_the_manager_sees_the_takings(client):
    place(client, quantity=2)
    place(client, item="tea", customer="Ali")
    response = client.get("/api/staff/takings", headers=basic("manager", "flat-white"))
    assert response.status_code == 200
    assert response.headers["Cache-Control"] == "no-store"
    assert response.get_json() == {"orders": 2, "takings_pence": 890}


def test_the_kitchen_bearer_token(client):
    missing = client.get("/api/kitchen/queue")
    assert_error(missing, 401, "Bearer")
    assert missing.headers["WWW-Authenticate"] == 'Bearer realm="Learn Cafe kitchen"'
    wrong = client.get("/api/kitchen/queue", headers={"Authorization": "Bearer nope"})
    assert wrong.headers["WWW-Authenticate"] == 'Bearer realm="Learn Cafe kitchen", error="invalid_token"'
    place(client)
    place(client, customer="Ali")
    client.patch("/api/orders/2", json={"status": "ready"})
    response = client.get("/api/kitchen/queue", headers={"Authorization": "Bearer kitchen-token-456"})
    assert [o["id"] for o in response.get_json()["queue"]] == [1]


def test_credentials_come_from_settings(tmp_path, monkeypatch):
    monkeypatch.setenv("CAFE_API_KEY", "k")
    monkeypatch.setenv("CAFE_BARISTA_PASSWORD", "b")
    monkeypatch.setenv("CAFE_KITCHEN_TOKEN", "t")
    client = create_app({"DATA_DIR": str(tmp_path)}).test_client()
    assert client.get("/api/partner/orders", headers={"X-API-Key": "k"}).status_code == 200
    assert client.get("/api/staff/rota", headers=basic("barista", "b")).status_code == 200
    assert client.get("/api/kitchen/queue", headers={"Authorization": "Bearer t"}).status_code == 200


# ---- The flaky coffee machine and the slow brew -----------------------------------------------------------------


def test_the_coffee_machine_fails_twice_then_works_then_repeats(client):
    results = [client.get("/api/coffee-machine") for _ in range(6)]
    assert [r.status_code for r in results] == [503, 503, 200, 503, 503, 200]
    assert results[0].headers["Retry-After"] == "1"
    assert results[1].get_json()["attempt"] == 2
    assert results[2].get_json() == {"status": "ready", "message": "The coffee machine is ready.", "attempt": 3}
    assert all(r.headers["Cache-Control"] == "no-store" for r in results)


def test_each_client_has_its_own_count(client):
    client.get("/api/coffee-machine?client=sam")
    assert client.get("/api/coffee-machine?client=ali").get_json()["attempt"] == 1
    assert client.get("/api/coffee-machine?client=sam").get_json()["attempt"] == 2


def test_failures_come_from_the_setting(tmp_path):
    client = create_app({"DATA_DIR": str(tmp_path), "COFFEE_MACHINE_FAILURES": 0}).test_client()
    assert client.get("/api/coffee-machine").status_code == 200


def test_brew_waits(client, monkeypatch):
    import app.api as api_module

    slept = []
    monkeypatch.setattr(api_module.time, "sleep", slept.append)
    assert client.get("/api/coffee-machine/brew?seconds=1.5").get_json() == {"status": "brewed", "seconds": 1.5}
    assert client.get("/api/coffee-machine/brew").get_json()["seconds"] == 2
    assert slept == [1.5, 2.0]
    for bad in ("11", "-1", "soon"):
        assert_error(client.get(f"/api/coffee-machine/brew?seconds={bad}"), 400)


# ---- Forms and files ---------------------------------------------------------------------------------------------


def test_feedback_as_a_urlencoded_form(client):
    response = client.post("/api/feedback", data={"message": "Lovely café, 10/10 & more", "rating": "5"})
    assert response.status_code == 201
    assert response.headers["Location"] == "/api/feedback/1"
    assert response.get_json() == {"id": 1, "message": "Lovely café, 10/10 & more", "rating": 5, "photo": None}
    assert client.get("/api/feedback/1").get_json()["rating"] == 5
    assert len(client.get("/api/feedback").get_json()["feedback"]) == 1
    assert_error(client.get("/api/feedback/9"), 404)


def test_feedback_with_a_photo(client):
    photo = (io.BytesIO(b"\xff\xd8not really a jpeg"), "latte.jpg", "image/jpeg")
    response = client.post(
        "/api/feedback", data={"message": "Look at this", "photo": photo}, content_type="multipart/form-data"
    )
    assert response.status_code == 201
    assert response.get_json()["photo"] == {"filename": "latte.jpg", "content_type": "image/jpeg", "bytes": 19}


def test_feedback_with_the_practice_photo(client):
    """curl in Depth uploads sample-app/latte.jpg with `curl -F 'photo=@latte.jpg'`; its Labs show 11087 bytes."""
    jpeg = (Path(__file__).parent.parent / "latte.jpg").read_bytes()
    assert jpeg.startswith(b"\xff\xd8\xff")  # a real JPEG
    photo = (io.BytesIO(jpeg), "latte.jpg", "image/jpeg")
    response = client.post(
        "/api/feedback",
        data={"message": "Look at the heart", "rating": "5", "photo": photo},
        content_type="multipart/form-data",
    )
    assert response.status_code == 201
    assert response.get_json()["photo"] == {"filename": "latte.jpg", "content_type": "image/jpeg", "bytes": 11087}


def test_feedback_checks(client):
    assert_error(client.post("/api/feedback", json={"message": "hi"}), 415, "Send a form")
    assert_error(client.post("/api/feedback", data={"rating": "5"}), 422, "message is required")
    assert_error(client.post("/api/feedback", data={"message": "hi", "rating": "6"}), 422, "rating")
    big = (io.BytesIO(b"x" * 1_100_000), "big.jpg", "image/jpeg")
    response = client.post("/api/feedback", data={"message": "big", "photo": big}, content_type="multipart/form-data")
    assert_error(response, 413, "too big")


# ---- Reset and shared state ------------------------------------------------------------------------------------


def test_reset_starts_the_api_afresh(client):
    place(client)
    client.get("/api/coffee-machine")
    assert client.post("/api/reset").status_code == 204
    assert client.get("/api/orders").get_json() == {"orders": []}
    assert place(client).headers["Location"] == "/api/orders/1"
    assert client.get("/api/coffee-machine").status_code == 503
    assert client.get("/api/coffee-machine").get_json()["attempt"] == 2


def test_state_is_shared_by_every_app_on_the_same_data_dir(tmp_path):
    # Like gunicorn's worker processes: two apps, one DATA_DIR.
    one = create_app({"DATA_DIR": str(tmp_path)}).test_client()
    two = create_app({"DATA_DIR": str(tmp_path)}).test_client()
    place(one)
    assert place(two).get_json()["id"] == 2
    one.get("/api/coffee-machine")
    assert two.get("/api/coffee-machine").get_json()["attempt"] == 2
