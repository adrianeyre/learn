"""Lesson 11: a supervisor that hands each part of a request to the right desk, and gets a report back.

The supervisor is a model with two tools, `ask_bookings` and `ask_orders`. Calling one doesn't run a function: the
supervisor node reads the call and hands over with `Command(goto=...)`.
"""

from typing import Annotated, Literal

from langchain_core.messages import AnyMessage, SystemMessage, ToolMessage
from langchain_core.tools import tool
from langgraph.graph import END, START, StateGraph, add_messages
from langgraph.types import Command

from cafe.chat_model import chat_model
from cafe.desk_agents import Job, build_bookings, build_orders

SUPERVISOR_SYSTEM = "You are the supervisor at the Learn Café. Give each desk its part of the job, then answer."


class Team(Job):
    conversation: Annotated[list[AnyMessage], add_messages]


@tool
def ask_bookings(job: str) -> str:
    """Give the bookings desk a job: finding and booking tables."""
    raise NotImplementedError("the supervisor hands over instead of running this")


@tool
def ask_orders(job: str) -> str:
    """Give the orders desk a job: taking food and drink orders."""
    raise NotImplementedError("the supervisor hands over instead of running this")


def supervisor(state: Team) -> Command[Literal["bookings", "orders", "__end__"]]:
    with_desks = chat_model().bind_tools([ask_bookings, ask_orders], parallel_tool_calls=False)
    reply = with_desks.invoke([SystemMessage(SUPERVISOR_SYSTEM), *state["conversation"]])
    if not reply.tool_calls:
        return Command(goto=END, update={"conversation": [reply]})
    call = reply.tool_calls[0]
    desk = call["name"].removeprefix("ask_")
    return Command(goto=desk, update={"conversation": [reply], "job": call["args"]["job"]})


def orders(state: Team) -> dict:
    """A wrapper: turn the team's `job` into the messages this agent understands, and its answer into a `report`."""
    done = build_orders().invoke({"messages": [state["job"]]})
    return {"report": done["messages"][-1].text}


def report_back(state: Team) -> dict:
    """Give the supervisor the desk's report, as the result of the call it made."""
    call = state["conversation"][-1].tool_calls[0]
    return {"conversation": [ToolMessage(state["report"], tool_call_id=call["id"], name=call["name"])]}


def build():
    graph = StateGraph(Team)
    graph.add_node("supervisor", supervisor)
    graph.add_node("bookings", build_bookings())  # shares `job` and `report`, so the graph itself is the node
    graph.add_node("orders", orders)
    graph.add_node("report_back", report_back)
    graph.add_edge(START, "supervisor")
    graph.add_edge("bookings", "report_back")
    graph.add_edge("orders", "report_back")
    graph.add_edge("report_back", "supervisor")
    return graph.compile()
