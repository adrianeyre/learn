"""The Practice Model's tiny tokeniser.

Real models split text into tokens with a learned vocabulary. The Practice Model uses a simple, fixed rule instead,
so a token count is the same on every computer: every run of letters, every run of digits and every other character
that isn't a space is a token, and a word longer than six letters is split into pieces of up to five letters
("chocolate" is "choco" + "late"). That gives about 1.3 tokens a word for English, like a real tokeniser.
"""

import re

_PIECES = re.compile(r"[A-Za-z]+|[0-9]+|[^\sA-Za-z0-9]")
_LONGEST_WORD = 6
_PIECE = 5


def token_spans(text: str) -> list[tuple[int, int]]:
    """The start and end of every token in `text`, so callers can cut text at token boundaries."""
    spans = []
    for match in _PIECES.finditer(text):
        start, end = match.span()
        if match.group().isalpha() and end - start > _LONGEST_WORD:
            spans.extend((i, min(i + _PIECE, end)) for i in range(start, end, _PIECE))
        else:
            spans.append((start, end))
    return spans


def tokenize(text: str) -> list[str]:
    """Split `text` into the Practice Model's tokens."""
    return [text[start:end] for start, end in token_spans(text)]


def count_tokens(text: str) -> int:
    """How many tokens `text` is to the Practice Model."""
    return len(token_spans(text))
