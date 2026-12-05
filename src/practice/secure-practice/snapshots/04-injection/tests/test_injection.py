import pytest
from cafe.app import app
from fastapi.testclient import TestClient

client = TestClient(app)


def search(q):
    return client.get("/menu/search", params={"q": q})


@pytest.mark.parametrize(
    "attack",
    [
        "'",
        "' OR 1=1 --",
        "zzz' UNION SELECT email, password_hash, 0 FROM accounts --",
    ],
)
def test_sql_in_a_search_is_only_ever_searched_for(attack):
    response = search(attack)
    assert response.status_code == 200
    assert response.json() == {"items": []}


def test_a_search_never_shows_what_isnt_on_the_menu_yet():
    assert "pumpkin" not in search("' OR 1=1 --").text.lower()


def test_an_ordinary_search_still_works():
    assert [item["id"] for item in search("latte").json()["items"]] == ["latte"]
