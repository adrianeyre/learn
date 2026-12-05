from cafe import limits
from cafe.app import app
from fastapi.testclient import TestClient

client = TestClient(app)


def login(password, email="sam@example.com"):
    return client.post("/login", json={"email": email, "password": password})


def test_after_5_wrong_passwords_the_next_try_is_429_with_retry_after():
    for guess in ["123456", "password", "qwerty", "letmein", "coffee"]:
        assert login(guess).status_code == 401
    response = login("sunshine1")  # even the right password has to wait
    assert response.status_code == 429
    assert 1 <= int(response.headers["Retry-After"]) <= 60


def test_the_limit_is_for_one_email_only():
    for _ in range(5):
        login("wrong")
    assert login("sunshine1", email="priya@example.com").status_code == 200


def test_a_right_password_clears_the_count():
    for _ in range(4):
        login("wrong")
    assert login("sunshine1").status_code == 200
    assert login("wrong").status_code == 401


def test_the_limit_ends_after_a_minute():
    for second in range(5):
        limits.failed("someone@example.com", now=1000 + second)
    assert limits.retry_after("someone@example.com", now=1010) == 50
    assert limits.retry_after("someone@example.com", now=1060) == 0
