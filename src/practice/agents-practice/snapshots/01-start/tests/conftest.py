import pytest


@pytest.fixture(autouse=True)
def in_a_temporary_folder(tmp_path, monkeypatch):
    """Each test gets its own empty folder for var/, memory/ and traces/, and never uses a real model."""
    monkeypatch.chdir(tmp_path)
    monkeypatch.delenv("PRACTICE_MODEL_URL", raising=False)
    yield
