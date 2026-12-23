"""Lesson 10: check everything a party needs at the same time, instead of one thing after another.

How many items a party wants is only known when the graph runs, so `one_check_each` returns a `Send` for each item:
"run `check_item` with this input". That is map-reduce: the checks are the map, and the reducer on `checks` plus
`write_report` are the reduce.
"""

import operator
import threading
import time
from typing import Annotated, TypedDict

from langgraph.graph import END, START, StateGraph
from langgraph.types import Send

from cafe import shop


class Party(TypedDict, total=False):
    people: int
    items: list[str]
    checks: Annotated[list[str], operator.add]  # many nodes write here in one step, so it needs a reducer
    report: str


class ItemCheck(TypedDict):
    """What one `check_item` is sent: only its own item, not the whole party."""

    item: str
    people: int


class Counter:
    """Counts how many checks are running at once, and remembers the most."""

    def __init__(self) -> None:
        self.lock, self.now, self.most = threading.Lock(), 0, 0

    def change(self, by: int) -> None:
        with self.lock:
            self.now += by
            self.most = max(self.most, self.now)


running = Counter()


def check_table(state: Party) -> Party:
    table = shop.current.free_table(state["people"], "13:00")
    return {"checks": [f"table: {table or 'none free'}"]}


def one_check_each(state: Party) -> list[Send]:
    return [Send("check_item", {"item": item, "people": state["people"]}) for item in state["items"]]


def check_item(check: ItemCheck) -> Party:
    running.change(+1)
    time.sleep(0.2)  # someone walks to the cupboard and counts
    left = shop.current.left(check["item"])
    running.change(-1)
    return {"checks": [f"{check['item']}: {'fine' if left >= check['people'] else f'only {left} left'}"]}


def write_report(state: Party) -> Party:
    """The checks can finish in any order, so sort them: the report is then the same every time."""
    return {"report": "\n".join(sorted(state["checks"]))}


def build():
    graph = StateGraph(Party)
    graph.add_node("check_table", check_table)
    graph.add_node("check_item", check_item)
    graph.add_node("write_report", write_report)
    graph.add_edge(START, "check_table")
    graph.add_conditional_edges(START, one_check_each, ["check_item"])
    graph.add_edge("check_table", "write_report")
    graph.add_edge("check_item", "write_report")  # runs once, after every check in the step has finished
    graph.add_edge("write_report", END)
    return graph.compile()
