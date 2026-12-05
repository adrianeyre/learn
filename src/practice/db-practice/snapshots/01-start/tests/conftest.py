import pytest

from cafe.build import build
from cafe.db import connect


@pytest.fixture
def db_path(tmp_path):
    """A fresh café database in a temporary folder, so the tests never touch cafe.db."""
    path = tmp_path / "cafe.db"
    build(path).close()
    return path


@pytest.fixture
def db(db_path):
    conn = connect(db_path)
    yield conn
    conn.close()
