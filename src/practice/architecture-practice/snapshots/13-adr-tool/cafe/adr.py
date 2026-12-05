"""Starts a new Architecture Decision Record: python -m cafe adr new "Split Loyalty into its own service"

It copies docs/adr/template.md to the next number, with the title and today's date filled in. You write the rest."""

import datetime
import re
from pathlib import Path

ADR_DIR = Path("docs/adr")


def new_adr(title, today=None):
    numbers = [int(path.name[:4]) for path in ADR_DIR.glob("[0-9][0-9][0-9][0-9]-*.md")]
    number = max(numbers, default=0) + 1
    slug = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
    path = ADR_DIR / f"{number:04d}-{slug}.md"
    text = (ADR_DIR / "template.md").read_text()
    text = text.replace("NNNN. Title: the decision, in a few words", f"{number:04d}. {title}", 1)
    text = text.replace("YYYY-MM-DD", (today or datetime.date.today()).isoformat(), 1)
    text = text.replace("Proposed, Accepted, or Superseded by ADR NNNN.", "Proposed", 1)
    path.write_text(text)
    return path


def list_adrs():
    for path in sorted(ADR_DIR.glob("[0-9][0-9][0-9][0-9]-*.md")):
        title = path.read_text().splitlines()[0].lstrip("# ")
        status = re.search(r"## Status\s+(\S.*)", path.read_text())
        print(f"{title:<55}{status.group(1) if status else ''}")
