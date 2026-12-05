"""The router: the café's front door. Tills and apps only ever call the router, which sends each request on to the
service that handles it. Moving a route to another service is a one-line change to ROUTES, and no client notices."""

import http.client
import json
from http.server import BaseHTTPRequestHandler
from urllib.parse import urlsplit

# (method, path prefix, service). The first match wins. "*" matches any method.
ROUTES = [
    ("GET", "/loyalty/", "loyalty"),
    ("GET", "/stock", "stock"),  # the new Stock service has taken over GET /stock from the Supplies module
    ("*", "/", "cafe"),
]


def service_for(method, path):
    for route_method, prefix, service in ROUTES:
        if route_method in ("*", method) and path.startswith(prefix):
            return service
    return None


def make_router(urls):
    class Router(BaseHTTPRequestHandler):
        def do_GET(self):
            self.forward()

        def do_POST(self):
            self.forward()

        def do_PUT(self):
            self.forward()

        def forward(self):
            service = service_for(self.command, self.path)
            body = self.rfile.read(int(self.headers.get("Content-Length", 0)))
            target = urlsplit(urls[service])
            try:
                conn = http.client.HTTPConnection(target.hostname, target.port, timeout=30)
                conn.request(self.command, self.path, body=body or None, headers={"Content-Type": "application/json"})
                answer = conn.getresponse()
                status, data = answer.status, answer.read()
            except OSError:
                status, data = 502, json.dumps({"error": f"{service} is unavailable"}).encode()
            self.service = service
            self.send_response(status)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def log_message(self, format, *args):
            pass

        def log_request(self, code="-", size="-"):
            if self.path != "/health":
                print(f"router   {self.command} {self.path} -> {self.service} {code}", flush=True)

    return Router
