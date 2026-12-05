import os
import shutil
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent


@pytest.fixture(autouse=True)
def practice_model_only(monkeypatch):
    """Tests always use the Practice Model, even if you've pointed it at a real one."""
    for name in ("PRACTICE_MODEL_URL", "PRACTICE_MODEL_NAME", "PRACTICE_MODEL_API_KEY", "LEARN_EMBED_MODEL"):
        monkeypatch.delenv(name, raising=False)


@pytest.fixture
def cafe(tmp_path, monkeypatch):
    """A copy of the café's documents in a folder of its own, so tests never touch your index.json."""
    shutil.copytree(ROOT / "docs", tmp_path / "docs")
    shutil.copytree(ROOT / "evals", tmp_path / "evals", dirs_exist_ok=True) if (ROOT / "evals").exists() else None
    monkeypatch.chdir(tmp_path)
    return tmp_path


os.environ.setdefault("PYTHONDONTWRITEBYTECODE", "1")
