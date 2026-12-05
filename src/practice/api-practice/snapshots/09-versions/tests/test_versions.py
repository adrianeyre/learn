from cafe.app import app
from fastapi.testclient import TestClient

client = TestClient(app)


def test_v2_names_the_customer_on_an_order():
    order = client.get("/v2/orders/1").json()
    assert order["customer"] == {"id": "C42", "name": "Sam Okafor"}
    assert "customer_id" not in order


def test_v1_still_gives_the_customer_id_so_old_clients_keep_working():
    assert client.get("/v1/orders/1").json()["customer_id"] == "C42"


def test_v1_responses_say_it_is_deprecated_and_when_it_stops():
    response = client.get("/v1/menu")
    assert response.headers["Deprecation"] == "@1796083200"
    assert response.headers["Sunset"] == "Wed, 30 Jun 2027 23:59:59 GMT"
    assert response.headers["Link"] == '</v2>; rel="successor-version"'


def test_v2_responses_are_not_deprecated():
    assert "Deprecation" not in client.get("/v2/menu").headers


def test_both_versions_share_the_same_orders():
    placed = client.post("/v2/orders", json={"customer_id": "C7", "lines": [{"item_id": "tea"}]})
    assert placed.status_code == 201 and placed.headers["Location"] == f"/v2/orders/{placed.json()['id']}"
    assert client.get(f"/v1/orders/{placed.json()['id']}").json()["customer_id"] == "C7"


def test_v2_pages_link_to_v2():
    assert client.get("/v2/orders", params={"limit": 5}).json()["next"].startswith("/v2/orders?")


def test_the_old_unversioned_urls_redirect_to_v1():
    response = client.get("/orders?limit=5", follow_redirects=False)
    assert response.status_code == 308
    assert response.headers["Location"] == "/v1/orders?limit=5"
