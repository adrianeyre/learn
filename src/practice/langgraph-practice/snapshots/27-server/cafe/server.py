"""Lesson 15: the agent for the LangGraph server. langgraph.json points at `graph`.

There's no checkpointer or store here: the server has its own, and gives them to the graph when it runs.
"""

from cafe.agent import build

graph = build()
