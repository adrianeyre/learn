"""Load the café's documents: the Markdown files in docs/, each with a few lines of front matter."""

import hashlib
from dataclasses import dataclass
from pathlib import Path

DOCS = Path("docs")


@dataclass(frozen=True)
class Document:
    name: str  # the file name, such as allergens.md
    title: str
    audience: str  # who may see it: public, or staff only
    updated: str  # when it was last changed, as YYYY-MM-DD
    text: str  # everything after the front matter

    @property
    def stem(self) -> str:
        return self.name.removesuffix(".md")

    @property
    def content_hash(self) -> str:
        """A fingerprint of the document: it changes whenever any of its text does (Lesson 10)."""
        whole = f"{self.title}\n{self.audience}\n{self.updated}\n{self.text}"
        return hashlib.sha256(whole.encode("utf-8")).hexdigest()[:12]


def parse(name: str, raw: str) -> Document:
    """Read one document: front matter between two --- lines, then Markdown."""
    _, front, text = raw.split("---\n", 2)
    fields = dict(line.split(": ", 1) for line in front.strip().splitlines())
    return Document(name, fields["title"], fields["audience"], fields["updated"], text.strip() + "\n")


def load_documents(folder: Path = DOCS) -> list[Document]:
    """Every document in the folder, in name order."""
    return [parse(path.name, path.read_text(encoding="utf-8")) for path in sorted(folder.glob("*.md"))]
