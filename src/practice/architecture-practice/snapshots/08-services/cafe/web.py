"""Shared HTTP plumbing for the whole café: route tables, JSON in and out, and the request log."""

import json
import re
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


class HttpError(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status


class Route:
    """GET /loyalty/{customer} -> handler(customer=...). Handlers for POST and PUT also get the JSON body."""

    def __init__(self, method, path, handler, module):
        self.method, self.path, self.handler, self.module = method, path, handler, module
        self.pattern = re.compile("^" + re.sub(r"\{(\w+)\}", r"(?P<\1>[^/]+)", path) + "$")


def make_handler(name, routes, slow=0):
    """A request handler for one service. slow makes every request wait that many seconds, to act out a slow service."""

    class Handler(BaseHTTPRequestHandler):
        lock = threading.Lock()

        def do_GET(self):
            self.dispatch()

        def do_POST(self):
            self.dispatch()

        def do_PUT(self):
            self.dispatch()

        def dispatch(self):
            if self.command == "GET" and self.path == "/health":
                return self.send_json(200, {"status": "ok", "service": name})
            time.sleep(slow)
            for route in routes:
                match = route.pattern.match(self.path)
                if match and route.method == self.command:
                    kwargs = dict(match.groupdict())
                    if self.command in ("POST", "PUT"):
                        kwargs["body"] = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))) or b"{}")
                    try:
                        with self.lock:
                            status, body = route.handler(**kwargs)
                    except HttpError as error:
                        status, body = error.status, {"error": str(error)}
                    return self.send_json(status, body)
            self.send_json(404, {"error": "not found"})

        def send_json(self, status, body):
            data = json.dumps(body, ensure_ascii=False).encode()
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def log_message(self, format, *args):
            pass

        def log_request(self, code="-", size="-"):
            if self.path != "/health":
                print(f"{name:<8} {self.command} {self.path} {code}", flush=True)

    return Handler


class Running:
    """A server started in the background."""

    def __init__(self, name, handler, port=0, **parts):
        self.name = name
        self.server = ThreadingHTTPServer(("127.0.0.1", port), handler)
        self.url = f"http://127.0.0.1:{self.server.server_port}"
        self.__dict__.update(parts)
        threading.Thread(target=self.server.serve_forever, kwargs={"poll_interval": 0.05}, daemon=True).start()

    def stop(self):
        self.server.shutdown()
        self.server.server_close()
