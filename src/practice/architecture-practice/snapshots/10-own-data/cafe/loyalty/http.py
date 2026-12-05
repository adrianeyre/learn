"""Loyalty's routes."""

from cafe.database import Transaction
from cafe.web import Route


def routes(loyalty, db):
    def add_stamps(customer, body):
        with Transaction(db):
            return 200, loyalty.add_stamps(customer, body["order_id"], body["items"])

    def receive_event(body):
        if body["type"] == "menu-item-changed":
            with Transaction(db):
                loyalty.menu_item_changed(body["id"], body["kind"])
        return 200, {"received": body["type"]}

    return [
        Route("GET", "/loyalty/{customer}", lambda customer: (200, loyalty.card(customer)), "loyalty"),
        Route("POST", "/loyalty/{customer}/stamps", add_stamps, "loyalty"),
        Route("POST", "/events", receive_event, "loyalty"),
    ]
