from cafe.app import app
from fastapi.testclient import TestClient

client = TestClient(app)


def all_pages(url):
    ids = []
    while url:
        page = client.get(url).json()
        ids += [o["id"] for o in page["items"]]
        url = page["next"]
    return ids


def test_the_first_page_is_the_newest_orders():
    page = client.get("/v1/orders", params={"limit": 5}).json()
    assert [o["id"] for o in page["items"]] == [23, 22, 21, 20, 19]
    assert page["next"].startswith("/v1/orders?limit=5&cursor=")


def test_following_next_visits_every_order_once():
    ids = all_pages("/v1/orders?limit=5")
    assert ids == sorted(ids, reverse=True) and len(ids) == len(set(ids)) == 23


def test_a_new_order_doesnt_shift_the_pages_youre_reading():
    first = client.get("/v1/orders", params={"limit": 5}).json()
    client.post("/v1/orders", json={"customer_id": "C7", "lines": [{"item_id": "tea"}]})
    second = client.get(first["next"]).json()
    assert [o["id"] for o in second["items"]] == [18, 17, 16, 15, 14]


def test_filters_and_sorting_carry_on_to_the_next_page():
    page = client.get(
        "/v1/orders", params={"status": "collected", "customer_id": "C42", "sort": "placed_at", "limit": 3}
    )
    assert [o["id"] for o in page.json()["items"]] == [1, 3, 5]
    assert "status=collected&customer_id=C42&sort=placed_at" in page.json()["next"]
    rest = all_pages(page.json()["next"])
    assert rest == [7, 9, 11, 13, 15, 17]


def test_the_last_page_has_no_next():
    assert client.get("/v1/orders", params={"status": "placed"}).json()["next"] is None


def test_a_limit_too_big_is_a_problem():
    response = client.get("/v1/orders", params={"limit": 500})
    assert response.status_code == 422
    assert response.json()["errors"] == [{"parameter": "limit", "detail": "Input should be less than or equal to 50"}]


def test_a_made_up_cursor_is_a_problem():
    assert client.get("/v1/orders", params={"cursor": "nonsense"}).status_code == 400
