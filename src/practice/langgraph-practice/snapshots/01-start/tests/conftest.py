import socket

import pytest

from cafe import shop

LOCAL = ("127.0.0.1", "::1", "localhost")


@pytest.fixture(autouse=True)
def a_fresh_cafe(tmp_path, monkeypatch):
    """Each test gets its own empty folder and shop, no AI keys, and only authored answers."""
    monkeypatch.chdir(tmp_path)
    monkeypatch.setattr(shop, "current", shop.Shop())
    for name in ("PRACTICE_MODEL_URL", "LANGSMITH_API_KEY", "OPENAI_API_KEY", "ANTHROPIC_API_KEY"):
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setenv("PRACTICE_MODEL_STRICT", "1")


@pytest.fixture(autouse=True)
def this_computer_only(monkeypatch):
    """A test fails if anything opens a connection to anywhere but this computer."""
    connect = socket.socket.connect

    def local_connect(self, address):
        if self.family != getattr(socket, "AF_UNIX", None) and address[0] not in LOCAL:
            raise AssertionError(f"tried to connect to {address}")
        return connect(self, address)

    monkeypatch.setattr(socket.socket, "connect", local_connect)
    monkeypatch.setattr(socket.socket, "connect_ex", local_connect)
