"""Starting and stopping the café's two services in the background: `python -m cafe up` and `python -m cafe down`."""

import os
import shutil
import signal
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

from cafe import web

TELEMETRY = Path(os.environ.get("CAFE_TELEMETRY", "telemetry"))
SERVICES = {"orders": web.ORDERS_PORT, "kitchen": web.KITCHEN_PORT}


def up():
    """Starts Kitchen and Orders with an empty telemetry/ folder, and waits until both answer."""
    down(quiet=True)
    for name, port in SERVICES.items():
        if _wait_for(f"http://127.0.0.1:{port}/health", seconds=0.1):
            print(f"Something is already using port {port}. If it's another copy of the café, stop it with "
                  "`python -m cafe down` in the folder you started it from.", file=sys.stderr)
            return 1
    shutil.rmtree(TELEMETRY, ignore_errors=True)
    TELEMETRY.mkdir(parents=True)
    started = {}
    for name in ["kitchen", "orders"]:
        with open(TELEMETRY / f"{name}.log", "w") as log:
            process = subprocess.Popen(
                [sys.executable, "-u", "-m", f"cafe.{name}"],
                stdout=log,
                stderr=subprocess.STDOUT,
                stdin=subprocess.DEVNULL,
                start_new_session=True,
            )
        (TELEMETRY / f"{name}.pid").write_text(str(process.pid))
        started[name] = process
    for name, port in SERVICES.items():
        if not _wait_for(f"http://127.0.0.1:{port}/health") or started[name].poll() is not None:
            print(f"The {name} service didn't start: see {TELEMETRY / f'{name}.log'}", file=sys.stderr)
            down(quiet=True)
            return 1
    print(f"Orders   http://127.0.0.1:{SERVICES['orders']}   writes to {TELEMETRY}/orders.log")
    print(f"Kitchen  http://127.0.0.1:{SERVICES['kitchen']}   writes to {TELEMETRY}/kitchen.log")
    print("Stop them with: python -m cafe down")
    return 0


def down(quiet=False):
    """Stops both services, letting them write out any telemetry they're holding."""
    stopped = []
    for name in SERVICES:
        pid_file = TELEMETRY / f"{name}.pid"
        if not pid_file.exists():
            continue
        pid = int(pid_file.read_text())
        pid_file.unlink()
        try:
            os.kill(pid, signal.SIGTERM)
        except ProcessLookupError:
            continue
        for _ in range(50):
            try:
                os.kill(pid, 0)
            except ProcessLookupError:
                break
            time.sleep(0.1)
        else:  # still running after 5 seconds: stop it at once
            os.kill(pid, signal.SIGKILL)
        stopped.append(name)
    if not quiet:
        print(f"Stopped {' and '.join(n.capitalize() for n in stopped)}" if stopped else "Nothing was running")
    return 0


def _wait_for(url, seconds=10):
    for _ in range(int(seconds * 10)):
        try:
            with urllib.request.urlopen(url, timeout=1):
                return True
        except OSError:
            time.sleep(0.1)
    return False
