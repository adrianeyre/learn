"""Split documents into chunks: small, self-contained pieces that retrieval can find and a prompt can hold.

Three ways to do it (Lesson 2), each measured in the Practice Model's tokens:

- fixed:     cut every SIZE tokens, wherever that falls;
- overlap:   cut every SIZE tokens, but start each chunk OVERLAP tokens before the last one ended;
- headings:  one chunk for each ## section, with its heading, cut into SIZE-token pieces (with OVERLAP) only if it's
             too long.
"""

import re
from dataclasses import dataclass

from cafe.documents import Document
from practice_model import token_spans

STRATEGY = "headings"
SIZE = 80
OVERLAP = 15


@dataclass(frozen=True)
class Chunk:
    id: str  # where it came from: allergens#chocolate-brownie, or allergens#3 for a fixed-size chunk
    source: str  # the document's file name
    heading: str  # the section it's from
    updated: str  # when its document was last changed
    audience: str  # who may see it: public, or staff only
    text: str


def slug(heading: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", heading.lower()).strip("-")


def _pieces(text: str, size: int, overlap: int) -> list[str]:
    """Cut text every `size` tokens, each piece starting `overlap` tokens before the last one ended."""
    spans = token_spans(text)
    pieces, start = [], 0
    while start < len(spans):
        end = min(start + size, len(spans))
        pieces.append(text[spans[start][0] : spans[end - 1][1]].strip())
        if end == len(spans):
            break
        start = end - overlap
    return pieces


def _sections(doc: Document) -> list[tuple[str, str]]:
    """The document's ## sections as (heading, text); text before the first ## goes under the # title."""
    sections, heading, lines = [], doc.title, []
    for line in doc.text.splitlines():
        if line.startswith("## "):
            sections.append((heading, "\n".join(lines).strip()))
            heading, lines = line[3:].strip(), []
        elif not line.startswith("# "):
            lines.append(line)
    sections.append((heading, "\n".join(lines).strip()))
    return [(h, t) for h, t in sections if t]


def _chunk(doc: Document, cid: str, heading: str, text: str) -> Chunk:
    return Chunk(cid, doc.name, heading, doc.updated, doc.audience, text)


def chunk_fixed(doc: Document, size: int = SIZE) -> list[Chunk]:
    return chunk_overlapping(doc, size, 0)


def chunk_overlapping(doc: Document, size: int = SIZE, overlap: int = OVERLAP) -> list[Chunk]:
    body = "\n".join(line.removeprefix("## ").removeprefix("# ") for line in doc.text.splitlines())
    return [
        _chunk(doc, f"{doc.stem}#{n}", doc.title, piece) for n, piece in enumerate(_pieces(body, size, overlap), 1)
    ]


def chunk_by_headings(doc: Document, size: int = SIZE, overlap: int = OVERLAP) -> list[Chunk]:
    chunks = []
    for heading, text in _sections(doc):
        pieces = _pieces(f"{heading}\n{text}", size, overlap)
        for n, piece in enumerate(pieces, 1):
            suffix = f"-{n}" if len(pieces) > 1 else ""
            chunks.append(_chunk(doc, f"{doc.stem}#{slug(heading)}{suffix}", heading, piece))
    return chunks


STRATEGIES = {"fixed": chunk_fixed, "overlap": chunk_overlapping, "headings": chunk_by_headings}


def chunk(doc: Document, strategy: str = STRATEGY, size: int = SIZE, overlap: int = OVERLAP) -> list[Chunk]:
    if strategy == "fixed":
        return chunk_fixed(doc, size)
    return STRATEGIES[strategy](doc, size, overlap)
