"""The settings a CI/CD pipeline passes in as environment variables (CI/CD with GitHub Actions › Secrets & Variables).

A workflow sets `CAFE_NAME` from a repository variable and `ADMIN_TOKEN` from a secret, then starts the café. These
tests check the café reads both from the environment, the same way it does in a container or a Pod.
"""

from app.main import create_app


def test_the_cafe_name_comes_from_the_environment(monkeypatch, tmp_path):
    monkeypatch.setenv("CAFE_NAME", "Learn Café (staging)")
    client = create_app({"DATA_DIR": str(tmp_path)}).test_client()
    assert client.get("/").get_json()["cafe"] == "Learn Café (staging)"


def test_the_admin_token_comes_from_the_environment(monkeypatch, tmp_path):
    monkeypatch.setenv("ADMIN_TOKEN", "from-a-secret")
    client = create_app({"DATA_DIR": str(tmp_path)}).test_client()
    assert client.delete("/orders").status_code == 401
    assert client.delete("/orders", headers={"Authorization": "Bearer wrong"}).status_code == 401
    assert client.delete("/orders", headers={"Authorization": "Bearer from-a-secret"}).status_code == 204


def test_with_no_admin_token_anyone_can_clear_orders(monkeypatch, tmp_path):
    monkeypatch.delenv("ADMIN_TOKEN", raising=False)
    client = create_app({"DATA_DIR": str(tmp_path)}).test_client()
    assert client.delete("/orders").status_code == 204
