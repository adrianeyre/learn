"""python -m cafe adr new starts the next ADR from the template."""

import datetime

from cafe import adr


def test_a_new_adr_gets_the_next_number_the_title_and_the_date(tmp_path, monkeypatch):
    (tmp_path / "0001-record-architecture-decisions.md").write_text("# 0001. Record architecture decisions\n")
    (tmp_path / "template.md").write_text(adr.ADR_DIR.joinpath("template.md").read_text())
    monkeypatch.setattr(adr, "ADR_DIR", tmp_path)
    path = adr.new_adr("Split Loyalty into its own service", datetime.date(2026, 3, 2))
    assert path.name == "0002-split-loyalty-into-its-own-service.md"
    text = path.read_text()
    assert text.startswith("# 0002. Split Loyalty into its own service\n\nDate: 2026-03-02\n\n## Status\n\nProposed\n")
    assert "## Context" in text and "## Decision" in text and "## Consequences" in text
