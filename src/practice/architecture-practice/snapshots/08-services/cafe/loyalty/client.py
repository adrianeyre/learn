"""Talks to the Loyalty service over HTTP. It has the same methods as Loyalty, so Ordering can't tell the difference:
only cafe/app.py knows that Loyalty now runs in its own process."""

import json
import urllib.error
import urllib.request

from cafe.web import HttpError


class LoyaltyClient:
    def __init__(self, url):
        self.url = url

    def card(self, customer):
        return self.call("GET", f"/loyalty/{customer}")

    def add_stamps(self, customer, order_id, item_ids):
        return self.call("POST", f"/loyalty/{customer}/stamps", {"order_id": order_id, "items": item_ids})

    def call(self, method, path, body=None):
        data = json.dumps(body).encode() if body is not None else None
        request = urllib.request.Request(self.url + path, data=data, method=method,
                                         headers={"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(request) as response:
                return json.load(response)
        except urllib.error.URLError:
            raise HttpError(502, "loyalty is unavailable")
