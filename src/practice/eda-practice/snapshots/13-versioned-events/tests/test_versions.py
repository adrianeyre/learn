import json
import shutil
from pathlib import Path

from cafe import dashboard
from cafe.app import build_cafe
from cafe.store import EventStore, from_record
from cafe.upcasters import upcast

LAST_WEEK = Path(__file__).parent.parent / "data" / "last-week.jsonl"


def test_a_version_1_order_is_upcast_to_version_2():
    old = {"id": "evt-0001", "type": "OrderPlaced", "data": {"order_id": 1, "customer": None, "items": ["tea"], "total": 200}}
    assert upcast(old)["version"] == 2
    assert upcast(old)["data"]["items"] == [["tea", None]]


def test_last_weeks_events_still_build_the_dashboard(tmp_path):
    store = shutil.copy(LAST_WEEK, tmp_path / "events.jsonl")
    dashboard.project(EventStore(store), tmp_path / "dashboard.json")
    assert dashboard.load(tmp_path / "dashboard.json")["sold"] == {
        "latte": 2, "scone": 1, "tea": 1, "espresso": 1, "croissant": 1,
    }


def test_new_events_carry_on_after_old_ones(tmp_path):
    store = shutil.copy(LAST_WEEK, tmp_path / "events.jsonl")
    cafe = build_cafe(store)
    assert cafe["loyalty"].points("Ali") == 18
    lines = Path(store).read_text().splitlines()
    assert json.loads(lines[0]).get("version") is None  # the stored file is never changed


def test_a_field_this_version_does_not_know_is_ignored():
    record = {"id": "evt-0001", "type": "OrderReady", "version": 1, "data": {"order_id": 1, "table": 4}}
    assert from_record(record).order_id == 1
