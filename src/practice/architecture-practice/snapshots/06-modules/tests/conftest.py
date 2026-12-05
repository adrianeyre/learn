import json
import urllib.error
import urllib.request

import pytest

from cafe.app import start


class Client:
    """Talks to a running café over HTTP, the way a till or an app would."""

    def __init__(self, url):
        self.url = url

    def request(self, method, path, body=None):
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(self.url + path, data=data, method=method,
                                     headers={"Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=10) as response:
                return response.status, json.load(response)
        except urllib.error.HTTPError as error:
            return error.code, json.load(error)

    def get(self, path):
        return self.request("GET", path)

    def post(self, path, body):
        return self.request("POST", path, body)

    def put(self, path, body):
        return self.request("PUT", path, body)


@pytest.fixture
def running(tmp_path):
    running = start(tmp_path)
    yield running
    running.stop()


@pytest.fixture
def cafe(running):
    return Client(running.url)
