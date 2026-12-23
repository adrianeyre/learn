import json
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

import pytest

import practice_model as model
from cafe import responses  # noqa: F401  (the authored replies)

LEMON = [{"role": "user", "content": "Is there any lemon cake left?"}]


def test_the_same_reply_every_time():
    assert model.chat(LEMON) == model.chat(LEMON)


def test_replies_in_the_shape_real_chat_apis_use():
    reply = model.chat(LEMON)
    assert reply["choices"][0]["message"]["role"] == "assistant"
    assert reply["choices"][0]["finish_reason"] == "stop"
    assert reply["usage"]["total_tokens"] == reply["usage"]["prompt_tokens"] + reply["usage"]["completion_tokens"]


def test_asks_for_a_tool_when_one_is_on_offer():
    tools = [{"type": "function", "function": {"name": "check_stock", "description": "", "parameters": {}}}]
    reply = model.chat(LEMON, tools)
    assert reply["choices"][0]["finish_reason"] == "tool_calls"
    tool_call = reply["choices"][0]["message"]["tool_calls"][0]
    assert tool_call["function"] == {"name": "check_stock", "arguments": '{"item": "lemon cake"}'}


def test_any_other_prompt_gets_an_explained_fallback():
    reply = model.chat([{"role": "user", "content": "Write me a poem about Tuesdays"}])
    assert "authored reply" in reply["choices"][0]["message"]["content"]


def test_a_request_bigger_than_the_context_window_is_refused():
    with pytest.raises(model.ContextWindowExceeded):
        model.chat([{"role": "user", "content": "word " * 3000}])


def test_tokens_streaming_and_embeddings():
    assert model.count_tokens("Is there any lemon cake left?") == 7
    assert "".join(model.stream(LEMON)) == model.chat(LEMON)["choices"][0]["message"]["content"]
    assert model.embed("lemon cake") == model.embed("lemon cake")


def test_a_real_model_can_be_used_instead(monkeypatch):
    """PRACTICE_MODEL_URL sends the same request to any OpenAI-compatible endpoint (here, a stand-in on this computer)."""
    seen = {}

    class Endpoint(BaseHTTPRequestHandler):
        def do_POST(self):
            seen["path"] = self.path
            seen["authorization"] = self.headers["Authorization"]
            seen["body"] = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            answer = {"choices": [{"message": {"role": "assistant", "content": "Hello from a real model"}}]}
            body = json.dumps(answer).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, *args):
            pass

    server = HTTPServer(("127.0.0.1", 0), Endpoint)
    threading.Thread(target=server.handle_request, daemon=True).start()
    monkeypatch.setenv("PRACTICE_MODEL_URL", f"http://127.0.0.1:{server.server_port}/v1")
    monkeypatch.setenv("PRACTICE_MODEL_NAME", "some-model")
    monkeypatch.setenv("PRACTICE_MODEL_API_KEY", "some-key")
    reply = model.chat(LEMON)
    server.server_close()
    assert reply["choices"][0]["message"]["content"] == "Hello from a real model"
    assert seen["path"] == "/v1/chat/completions"
    assert seen["body"]["model"] == "some-model"
    assert seen["authorization"] == "Bearer some-key"
