import hashlib
import hmac
import subprocess
import sys
from pathlib import Path

import pytest
from cafe import tokens
from cafe.app import app
from fastapi.testclient import TestClient

client = TestClient(app)


def test_there_is_no_secret_key_in_the_code():
    assert "learn-cafe-secret-2026" not in Path(tokens.__file__).read_text()


def test_a_token_made_with_the_old_leaked_key_is_refused():
    forged = "C7." + hmac.new(b"learn-cafe-secret-2026", b"C7", hashlib.sha256).hexdigest()
    assert client.get("/orders/2", headers={"Authorization": f"Bearer {forged}"}).status_code == 401


def test_without_a_key_no_token_is_made_or_trusted(monkeypatch):
    monkeypatch.delenv("CAFE_SECRET_KEY")
    with pytest.raises(tokens.MissingSecretKey):
        tokens.sign("C42")


def test_the_server_refuses_to_start_without_a_key(monkeypatch):
    monkeypatch.delenv("CAFE_SECRET_KEY")
    here = Path(__file__).parent.parent
    result = subprocess.run(
        [sys.executable, "-m", "cafe", "serve", "--port", "8799"], cwd=here, capture_output=True, text=True, timeout=10
    )
    assert result.returncode == 1
    assert "CAFE_SECRET_KEY isn't set" in result.stderr
