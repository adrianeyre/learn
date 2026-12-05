"""Every prompt the café's commands and conversations use has an authored Practice Model reply."""

from pathlib import Path

import practice_model as model
from cafe import responses

ROOT = Path(__file__).parent.parent


def test_every_prompt_in_responses_has_a_reply():
    for name in dir(responses):
        value = getattr(responses, name)
        if name.isupper() and isinstance(value, str):
            assert model.has_reply(value), value


def test_every_line_of_every_conversation_has_a_reply():
    for file in (ROOT / "conversations").glob("*.txt"):
        for line in file.read_text().splitlines():
            assert model.has_reply(line), f"{file.name}: {line}"
