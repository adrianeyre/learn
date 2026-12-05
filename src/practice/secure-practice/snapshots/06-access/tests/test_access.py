from cafe.app import app
from fastapi.testclient import TestClient

client = TestClient(app)


def login(email):
    password = "flat-white-forever" if email == "martin@example.com" else "sunshine1"
    token = client.post("/login", json={"email": email, "password": password}).json()["token"]
    return {"Authorization": f"Bearer {token}"}


def test_a_customer_cannot_read_someone_elses_order():
    # Order 2 is Priya's.
    response = client.get("/orders/2", headers=login("sam@example.com"))
    assert response.status_code == 404
    assert "Oat milk" not in response.text


def test_someone_elses_order_looks_exactly_like_a_missing_one():
    sam = login("sam@example.com")
    someone_elses, missing = client.get("/orders/2", headers=sam), client.get("/orders/99", headers=sam)
    assert someone_elses.status_code == missing.status_code == 404
    assert someone_elses.json()["title"] == missing.json()["title"]


def test_the_owner_can_still_read_their_order():
    assert client.get("/orders/2", headers=login("priya@example.com")).json()["note"] == "Oat milk, please"
