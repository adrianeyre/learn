"""The small piece every café service shares: a plain-text HTTP server from Python's standard library."""

import os
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORT = int(os.environ["PORT"])
NAME = os.environ.get("INSTANCE", os.path.basename(sys.argv[0]).removesuffix(".py"))


class Handler(BaseHTTPRequestHandler):
    server_version = "LearnCafe/1.0"
    sys_version = ""

    def reply(self, status, text, headers=None):
        body = text.encode()
        self.send_response(status)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("X-Served-By", NAME)
        for name, value in (headers or {}).items():
            self.send_header(name, value)
        self.end_headers()
        self.wfile.write(body)

    def show_request(self):
        """Replies with the request exactly as this service received it (after any proxy)."""
        lines = [f"{NAME} received this request from {self.client_address[0]}:", "", self.requestline]
        lines += [f"{name}: {value}" for name, value in self.headers.items()]
        self.reply(200, "\n".join(lines) + "\n")


def serve(handler):
    print(f"{NAME} listening on port {PORT}", flush=True)
    ThreadingHTTPServer(("0.0.0.0", PORT), handler).serve_forever()
