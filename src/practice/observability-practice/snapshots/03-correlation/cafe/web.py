"""Small helpers shared by both services: answering with JSON, and calling another service."""

import json
import logging
import os
import signal
import sys
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from cafe import context

ORDERS_PORT = int(os.environ.get("CAFE_ORDERS_PORT", "8401"))
KITCHEN_PORT = int(os.environ.get("CAFE_KITCHEN_PORT", "8402"))
KITCHEN_URL = os.environ.get("CAFE_KITCHEN_URL", f"http://127.0.0.1:{KITCHEN_PORT}")


class Handler(BaseHTTPRequestHandler):
    server_version = "LearnCafe/1.0"
    protocol_version = "HTTP/1.1"

    def log_message(self, format, *args):
        """http.server's own free-text line for every request, now only shown when debugging."""
        logging.getLogger("http.server").debug(format, *args)

    def parse_request(self):
        """Before each request is handled: use the caller's correlation ID, or make a new one."""
        if not super().parse_request():
            return False
        context.correlation_id.set(self.headers.get(context.HEADER) or context.new_id())
        return True

    def read_json(self):
        length = int(self.headers.get("Content-Length") or 0)
        return json.loads(self.rfile.read(length) or b"{}")

    def send_json(self, status, body, headers=None):
        data = json.dumps(body).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.send_header(context.HEADER, context.correlation_id.get())
        for name, value in (headers or {}).items():
            self.send_header(name, value)
        self.end_headers()
        self.wfile.write(data)


def post_json(url, body, headers=None, timeout=5):
    """POSTs body as JSON and returns (status, reply). A service that can't be reached gives status 0."""
    request = urllib.request.Request(
        url,
        data=json.dumps(body).encode(),
        headers={"Content-Type": "application/json", **(headers or {})},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            return response.status, json.loads(response.read() or b"{}")
    except urllib.error.HTTPError as error:
        return error.code, json.loads(error.read() or b"{}")
    except OSError as error:
        return 0, {"error": str(error)}


def make_server(handler, port, **state):
    """A threaded HTTP server on 127.0.0.1 only, with each piece of state set as an attribute on the server."""
    server = ThreadingHTTPServer(("127.0.0.1", port), handler)
    server.daemon_threads = True
    for name, value in state.items():
        setattr(server, name, value)
    return server


def run(server, on_stop=None):
    """Serves until the process is told to stop (Ctrl+C, or `python -m cafe down`), then tidies up."""
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(0))
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
        if on_stop:
            on_stop()
