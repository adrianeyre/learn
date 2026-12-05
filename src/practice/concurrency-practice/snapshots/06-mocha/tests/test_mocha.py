import subprocess
import sys


def test_the_mocha_station_deadlocks_and_says_so():
    # In its own Python, because a deadlocked thread never lets go of its locks.
    result = subprocess.run(
        [sys.executable, "-m", "kitchen.mocha"], capture_output=True, text=True, timeout=10
    )
    assert result.returncode == 1
    assert "Deadlock!" in result.stdout
