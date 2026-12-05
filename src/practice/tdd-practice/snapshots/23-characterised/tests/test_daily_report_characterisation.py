"""A characterisation test: it pins down what the old report prints today, right or wrong, so we can
change its code safely. It runs the report the way the café does, because importing it runs it."""

import subprocess
import sys
from pathlib import Path

APPROVED = Path(__file__).parent / "approved" / "daily_report.txt"


def test_the_report_prints_exactly_what_it_printed_before():
    result = subprocess.run(
        [sys.executable, "-m", "legacy.daily_report"], capture_output=True, text=True, check=True
    )

    assert result.stdout == APPROVED.read_text()
