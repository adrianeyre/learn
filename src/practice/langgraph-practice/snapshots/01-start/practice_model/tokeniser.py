"""The Practice Model's tokeniser: it splits text into tokens, the pieces a model actually reads.

Real tokenisers learn a vocabulary of tens of thousands of pieces from a huge amount of text. This one has a few
hundred, written by hand in vocab.txt, and works the same way:

- At each point in the text it takes the **longest** piece in the vocabulary that matches. Common words are one
  token, usually with the space before them (" latte"). Rarer words split into several pieces (" aff", "og", "ato").
- Numbers are split into groups of up to three digits ("2026" is "202" then "6").
- Any other character is one token, and a character outside plain English letters, digits and punctuation (such
  as "é") is split into the bytes that store it, one token each, so it costs more tokens.

Every token has a number, its **ID**, which is what the model really sees: IDs 0-255 are single bytes, then the
vocabulary in order, then the digit groups.
"""

from __future__ import annotations

from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

VOCAB_FILE = Path(__file__).with_name("vocab.txt")
SPACE_MARK = "·"


@dataclass(frozen=True)
class Token:
    """One token: its text (or the byte it stands for) and its ID."""

    text: str
    id: int
    byte: int | None = None

    def show(self) -> str:
        """How the token is printed: [ latte], or [<C3>] for a single byte."""
        if self.byte is not None:
            return f"[<{self.byte:02X}>]"
        return "[" + self.text.replace("\n", "\\n") + "]"


@lru_cache(maxsize=1)
def vocabulary() -> tuple[str, ...]:
    """The vocabulary from vocab.txt, in ID order (without the bytes and digit groups)."""
    pieces = []
    for line in VOCAB_FILE.read_text(encoding="utf-8").splitlines():
        if not line or line.startswith("#"):
            continue
        pieces.append(" " + line[1:] if line.startswith(SPACE_MARK) else line)
    return tuple(pieces)


@lru_cache(maxsize=1)
def _ids() -> dict[str, int]:
    ids = {piece: 256 + i for i, piece in enumerate(vocabulary())}
    next_id = 256 + len(vocabulary())
    for width in (1, 2, 3):
        for n in range(10**width):
            digits = str(n).zfill(width)
            if digits not in ids:
                ids[digits] = next_id
                next_id += 1
    return ids


@lru_cache(maxsize=1)
def _longest() -> int:
    return max(len(piece) for piece in vocabulary())


def vocabulary_size() -> int:
    """How many different tokens there are: 256 bytes, the vocabulary and the digit groups."""
    return max(_ids().values()) + 1


def tokenise(text: str) -> list[Token]:
    """Split text into tokens, longest vocabulary match first."""
    ids = _ids()
    vocab = set(vocabulary())
    tokens: list[Token] = []
    i = 0
    while i < len(text):
        match = ""
        for length in range(min(_longest(), len(text) - i), 0, -1):
            piece = text[i : i + length]
            if piece in vocab:
                match = piece
                break
        if match:
            tokens.append(Token(match, ids[match]))
            i += len(match)
            continue
        char = text[i]
        if char.isascii() and char.isdigit():
            end = i
            while end < len(text) and end - i < 3 and text[end].isascii() and text[end].isdigit():
                end += 1
            digits = text[i:end]
            tokens.append(Token(digits, ids[digits]))
            i = end
            continue
        if char.isascii():
            tokens.append(Token(char, ord(char), byte=None))
            i += 1
            continue
        for byte in char.encode("utf-8"):
            tokens.append(Token(bytes([byte]).decode("latin-1"), byte, byte=byte))
        i += 1
    return tokens


def count_tokens(text: str) -> int:
    """How many tokens the text is."""
    return len(tokenise(text))


def detokenise(tokens: list[Token]) -> str:
    """Join tokens back into text, turning byte tokens back into the characters they store."""
    out = bytearray()
    for token in tokens:
        if token.byte is not None:
            out.append(token.byte)
        else:
            out.extend(token.text.encode("utf-8"))
    return out.decode("utf-8", errors="replace")


def show(tokens: list[Token]) -> str:
    """Tokens printed side by side: [Can][ I][ have][ a][ latte][?]"""
    return "".join(token.show() for token in tokens)
