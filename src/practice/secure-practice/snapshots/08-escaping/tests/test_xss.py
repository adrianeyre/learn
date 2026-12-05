import pytest
from cafe.app import app
from fastapi.testclient import TestClient

client = TestClient(app)


def login(email, password):
    token = client.post("/login", json={"email": email, "password": password}).json()["token"]
    return {"Authorization": f"Bearer {token}"}


def kitchen_with_note(note):
    sam = login("sam@example.com", "sunshine1")
    client.post("/orders", json={"lines": [{"item_id": "tea"}], "note": note}, headers=sam)
    return client.get("/kitchen", headers=login("martin@example.com", "flat-white-forever")).text


@pytest.mark.parametrize(
    "attack, shown",
    [
        ("<script>alert('hacked')</script>", "&lt;script&gt;alert(&#x27;hacked&#x27;)&lt;/script&gt;"),
        ('<img src=x onerror="alert(1)">', "&lt;img src=x onerror=&quot;alert(1)&quot;&gt;"),
    ],
)
def test_a_note_is_shown_as_text_never_run_as_html(attack, shown):
    page = kitchen_with_note(attack)
    assert attack not in page
    assert f"<p>Note: {shown}</p>" in page


def test_an_ordinary_note_looks_the_same():
    assert "<p>Note: Extra hot, please</p>" in kitchen_with_note("Extra hot, please")
