"""Talks to the Loyalty service over HTTP. It has the same methods as Loyalty, so Ordering can't tell the difference:
only cafe/app.py knows that Loyalty now runs in its own process.

A call over the network can fail or hang, so every call has a timeout, and a failed call is tried again a couple of
times, waiting a little longer each time (backoff). Loyalty's add_stamps is idempotent, so a retry is always safe."""

import json
import socket
import time
import urllib.error
import urllib.request

from cafe.web import HttpError

TIMEOUT = 1.0  # seconds to wait for an answer
RETRY_WAITS = [0.2, 0.4]  # seconds to wait before each retry


class LoyaltyUnavailable(HttpError):
    def __init__(self):
        super().__init__(502, "loyalty is unavailable")


class LoyaltyClient:
    def __init__(self, url):
        self.url = url

    def card(self, customer):
        return self.call("GET", f"/loyalty/{customer}")

    def add_stamps(self, customer, order_id, item_ids):
        return self.call("POST", f"/loyalty/{customer}/stamps", {"order_id": order_id, "items": item_ids})

    def call(self, method, path, body=None):
        data = json.dumps(body).encode() if body is not None else None
        for wait in RETRY_WAITS + [None]:
            request = urllib.request.Request(self.url + path, data=data, method=method,
                                             headers={"Content-Type": "application/json"})
            try:
                with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
                    return json.load(response)
            except (urllib.error.URLError, socket.timeout) as error:
                if isinstance(error, urllib.error.HTTPError):
                    problem = f"answered {error.code}"
                elif "timed out" in str(error):
                    problem = "timed out"
                else:
                    problem = "refused the connection"
                if wait is None:
                    print(f"cafe     loyalty {problem}; giving up", flush=True)
                    raise LoyaltyUnavailable()
                print(f"cafe     loyalty {problem}; trying again in {wait}s", flush=True)
                time.sleep(wait)
