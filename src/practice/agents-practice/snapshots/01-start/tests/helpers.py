from cafe import responses  # noqa: F401  (the authored replies)
from cafe.agent import Agent


def quiet(**options) -> Agent:
    return Agent(show=lambda _: None, **options)


def tools_called(result) -> list[str]:
    return [c["function"]["name"] for m in result.messages for c in m.get("tool_calls") or []]
