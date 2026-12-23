"""Used only by test.sh, through PYTHONPATH: Python programs can connect to this computer and nowhere else.

Every attempt to go further is refused and written to the file in LEARN_BLOCKED_LOG, because a library may hide the
error. test.sh fails if that file isn't empty.
"""

import os
import socket

LOCAL = ("127.0.0.1", "::1", "localhost", "0.0.0.0")
_connect, _connect_ex = socket.socket.connect, socket.socket.connect_ex


def _guard(original):
    def connect(self, address):
        if self.family in (socket.AF_INET, socket.AF_INET6) and address[0] not in LOCAL:
            with open(os.environ["LEARN_BLOCKED_LOG"], "a", encoding="utf-8") as log:
                log.write(f"{address}\n")
            raise OSError(f"no network in tests: {address}")
        return original(self, address)

    return connect


if os.environ.get("LEARN_BLOCKED_LOG"):
    socket.socket.connect = _guard(_connect)
    socket.socket.connect_ex = _guard(_connect_ex)
