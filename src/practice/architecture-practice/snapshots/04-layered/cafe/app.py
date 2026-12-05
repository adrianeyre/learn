"""Puts the layers together and starts the café. This is the only file that knows about every layer."""

import sys
import threading
from http.server import ThreadingHTTPServer
from pathlib import Path

from cafe.application.services import CafeService
from cafe.data.database import create_database
from cafe.presentation.http import CafeHandler

DATA = Path("data")


class Running:
    """A café started in the background, for the tests."""

    def __init__(self, server, service):
        self.server, self.service = server, service
        self.url = f"http://127.0.0.1:{server.server_port}"
        threading.Thread(target=server.serve_forever, kwargs={"poll_interval": 0.05}, daemon=True).start()

    def stop(self):
        self.server.shutdown()
        self.server.server_close()


def start(data_dir=DATA, port=0, cache_menu=0):
    service = CafeService(create_database(data_dir), cache_menu)
    handler = type("Handler", (CafeHandler,), {"service": service})
    return Running(ThreadingHTTPServer(("127.0.0.1", port), handler), service)


def serve_forever(port, cache_menu=0):
    running = start(DATA, port, cache_menu)
    print("Starting the Learn Café...")
    print(f"  cafe     {running.url}  (everything)")
    print("Press Ctrl+C to stop.", flush=True)
    try:
        threading.Event().wait()
    except KeyboardInterrupt:
        running.stop()
        print("\nStopped the Learn Café.")
        sys.exit(0)
