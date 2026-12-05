"""Stock's routes."""

from cafe.database import Transaction
from cafe.web import Route


def routes(stock, db):
    def receive_event(body):
        if body["type"] == "order-placed":
            with Transaction(db):
                stock.order_placed(body["order_id"], body["items"])
        return 200, {"received": body["type"]}

    return [
        Route("GET", "/stock", lambda: (200, stock.levels()), "stock"),
        Route("POST", "/events", receive_event, "stock"),
    ]
