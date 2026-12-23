"""Lesson 3: a loop. Bake trays of 5 scones until there are at least enough."""

from typing import Literal, TypedDict

from langgraph.graph import END, START, StateGraph

TRAY = 5


class Baking(TypedDict):
    wanted: int
    baked: int


def bake_a_tray(state: Baking) -> dict:
    return {"baked": state["baked"] + TRAY}


def enough(state: Baking) -> Literal["bake_a_tray", "__end__"]:
    return END if state["baked"] >= state["wanted"] else "bake_a_tray"


def build():
    graph = StateGraph(Baking)
    graph.add_node("bake_a_tray", bake_a_tray)
    graph.add_edge(START, "bake_a_tray")
    graph.add_conditional_edges("bake_a_tray", enough)
    return graph.compile()
