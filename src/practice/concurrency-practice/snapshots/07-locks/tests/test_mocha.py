import subprocess
import sys

import pytest


@pytest.mark.parametrize("run", range(3))
@pytest.mark.parametrize("option", [[], ["--timeouts"]])
def test_both_drinks_are_made_without_a_deadlock(option, run):
    # In its own Python, so a deadlock (if there ever was one) couldn't leave locks held in this one.
    result = subprocess.run(
        [sys.executable, "-m", "kitchen.mocha", *option], capture_output=True, text=True, timeout=10
    )
    assert result.returncode == 0, result.stdout
    assert "makes a mocha" in result.stdout
    assert "makes a hot chocolate" in result.stdout
    assert result.stdout.endswith("Both drinks made\n")
