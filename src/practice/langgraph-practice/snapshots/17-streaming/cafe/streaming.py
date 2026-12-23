"""Lesson 9: what each stream mode sends, turned into one line of text."""

from langchain_core.messages import AIMessageChunk

MODES = ("values", "updates", "messages", "custom")


def describe(mode: str, data) -> str | None:
    """What arrived, in words, or None if there's nothing in it for a customer to see."""
    if mode == "values":  # the whole state, after every step
        count = len(data["messages"])
        return f"the whole state, now with {count} message{'' if count == 1 else 's'}"
    if mode == "updates":  # {node: what it returned}, after every step
        return ", ".join(f"{node} finished" for node in data)
    if mode == "messages":  # (a piece of a message, where it came from), as the model writes it
        piece, _where = data
        return repr(piece.text) if isinstance(piece, AIMessageChunk) and piece.text else None
    return str(data)  # "custom": whatever a node or tool gave to its stream writer
