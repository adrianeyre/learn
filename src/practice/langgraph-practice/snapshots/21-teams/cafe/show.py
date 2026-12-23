"""Prints a graph's messages in words, with no ids, so a command prints the same thing every time."""

from langchain_core.messages import AIMessage, BaseMessage, ToolMessage


def show_message(message: BaseMessage, speaker: str = "Ask the Café") -> None:
    if isinstance(message, ToolMessage):
        print(f"{message.name} {'✗' if message.status == 'error' else '→'} {message.text}")
    elif isinstance(message, AIMessage) and message.tool_calls:
        for call in message.tool_calls:
            print(f"model → {call['name']}({', '.join(f'{k}={v!r}' for k, v in call['args'].items())})")
    elif isinstance(message, AIMessage):
        print(f"{speaker}: {message.text}")


def show_update(update: dict, speaker: str = "Ask the Café") -> None:
    """One step of `stream_mode="updates"`: {node: what it returned}."""
    for node, returned in update.items():
        if node == "__interrupt__":
            print("⏸ Paused: a person must decide first.")
            continue
        for message in (returned or {}).get("messages", []):
            show_message(message, speaker)
