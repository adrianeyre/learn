"""The contract test: the API must keep every promise in contract/openapi.json, the contract its clients were
given. If this fails, either put the API back, or make the change in a new version (see cafe/v2.py)."""

import json
from pathlib import Path

from cafe.app import app
from cafe.contract import breaking_changes

PUBLISHED = json.loads((Path(__file__).parent.parent / "contract" / "openapi.json").read_text())


def test_the_api_keeps_its_published_contract():
    assert breaking_changes(PUBLISHED, app.openapi()) == []


def test_the_checker_spots_a_removed_field():
    current = json.loads(json.dumps(PUBLISHED))
    del current["components"]["schemas"]["Order"]["properties"]["total"]
    assert breaking_changes(PUBLISHED, current) == ["Order.total was removed"]


def test_the_checker_allows_a_new_optional_field():
    current = json.loads(json.dumps(PUBLISHED))
    current["components"]["schemas"]["Order"]["properties"]["note"] = {"type": "string"}
    assert breaking_changes(PUBLISHED, current) == []
