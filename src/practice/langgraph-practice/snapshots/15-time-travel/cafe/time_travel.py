"""Lesson 7: go back to an earlier checkpoint. Checkpoint ids are long and random, so these count them from 1 instead."""

from langgraph.types import StateSnapshot


def history(graph, config: dict) -> list[StateSnapshot]:
    """Every checkpoint in the thread, oldest first. `get_state_history` gives the newest first."""
    return list(graph.get_state_history(config))[::-1]


def replay(graph, config: dict, number: int) -> dict:
    """Run again from a checkpoint. The steps before it are not repeated; the steps after it really are."""
    return graph.invoke(None, history(graph, config)[number - 1].config)


def fork(graph, config: dict, number: int, changes: dict) -> dict:
    """Change the state at a checkpoint, then carry on from there. The original run stays as it was."""
    branch = graph.update_state(history(graph, config)[number - 1].config, changes)
    return graph.invoke(None, branch)
