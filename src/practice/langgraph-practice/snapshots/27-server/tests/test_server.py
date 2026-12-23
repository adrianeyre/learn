import json
from pathlib import Path

from cafe.server import graph

HERE = Path(__file__).resolve().parents[1]


def test_the_config_points_at_the_graph():
    config = json.loads((HERE / "langgraph.json").read_text())
    assert config["graphs"] == {"cafe": "./cafe/server.py:graph"}


def test_the_server_brings_its_own_checkpointer():
    assert graph.checkpointer is None


def test_it_works_with_nobody_signed_in():
    answer = graph.invoke({"messages": ["Is there any lemon cake left?"]}, context={})["messages"][-1].text
    assert "3 slices" in answer
