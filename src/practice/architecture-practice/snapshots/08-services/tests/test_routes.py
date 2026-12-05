"""Every route answers through the router, whichever service it belongs to."""


def test_the_router_reaches_every_route(cafe, running):
    cafe.post("/orders", {"customer": "C42", "items": ["latte"]})
    for route in running.routes:
        path = route.path.replace("{id}", "1" if route.path.startswith("/orders") else "latte").replace("{customer}", "C42")
        body = {"name": "Latte", "price": "3.20", "kind": "drink"} if route.method == "PUT" else {"customer": "C42", "items": ["latte"]}
        status, _ = cafe.request(route.method, path, body if route.method != "GET" else None)
        assert status in (200, 201), f"{route.method} {path} answered {status}"
