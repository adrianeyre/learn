"""One process answers every route in ROUTES."""

from cafe.presentation.http import ROUTES


def test_one_process_answers_every_route(cafe):
    cafe.post("/orders", {"customer": "C42", "items": ["latte"]})
    for method, path, _ in ROUTES:
        path = path.replace("{id}", "1" if path.startswith("/orders") else "latte").replace("{customer}", "C42")
        body = {"name": "Latte", "price": "3.20", "kind": "drink"} if method == "PUT" else {"customer": "C42", "items": ["latte"]}
        status, _ = cafe.request(method, path, body if method != "GET" else None)
        assert status in (200, 201), f"{method} {path} answered {status}"
