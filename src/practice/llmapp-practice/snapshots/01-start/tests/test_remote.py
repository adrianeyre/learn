"""The optional real-model client, tested against a tiny OpenAI-compatible server on this computer."""

import json
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

import pytest

from practice_model import RateLimitError, RemoteModel, connect

REPLY = {"choices": [{"index": 0, "message": {"role": "assistant", "content": "Hello"}, "finish_reason": "stop"}],
         "usage": {"prompt_tokens": 5, "completion_tokens": 1, "total_tokens": 6}}


class Handler(BaseHTTPRequestHandler):
    seen: list = []

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        Handler.seen.append((self.path, self.headers.get("Authorization"), body))
        if body["messages"][-1]["content"] == "busy":
            self.send_response(429)
            self.send_header("Retry-After", "3")
            self.end_headers()
            return
        self.send_response(200)
        if body.get("stream"):
            self.send_header("Content-Type", "text/event-stream")
            self.end_headers()
            for text in ("Hel", "lo"):
                chunk = {"choices": [{"index": 0, "delta": {"content": text}, "finish_reason": None}]}
                self.wfile.write(f"data: {json.dumps(chunk)}\n\n".encode())
            self.wfile.write(b"data: [DONE]\n\n")
        else:
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(json.dumps(REPLY).encode())

    def log_message(self, *args):
        pass


@pytest.fixture
def url():
    server = HTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, kwargs={"poll_interval": 0.01}, daemon=True).start()
    yield f"http://127.0.0.1:{server.server_port}/v1"
    server.shutdown()


def test_sends_an_openai_compatible_request(url):
    model = RemoteModel(url, "some-model", "secret")
    assert model.chat([{"role": "user", "content": "hi"}])["choices"][0]["message"]["content"] == "Hello"
    path, auth, body = Handler.seen[-1]
    assert (path, auth, body["model"]) == ("/v1/chat/completions", "Bearer secret", "some-model")


def test_reads_a_stream(url):
    chunks = RemoteModel(url, "m").chat([{"role": "user", "content": "hi"}], stream=True)
    assert "".join(c["choices"][0]["delta"]["content"] for c in chunks) == "Hello"


def test_turns_status_codes_into_the_same_errors(url):
    with pytest.raises(RateLimitError) as error:
        RemoteModel(url, "m").chat([{"role": "user", "content": "busy"}])
    assert error.value.retry_after == 3


def test_connect_uses_the_url_when_set(url, monkeypatch):
    monkeypatch.setenv("LEARN_MODEL_URL", url)
    assert isinstance(connect(), RemoteModel)
