"""Ordering's routes: JSON in, JSON out."""

from cafe.money import money
from cafe.ordering.service import InvalidOrder
from cafe.web import HttpError, Route


def item_json(row):
    return {"id": row["id"], "name": row["name"], "price": money(row["price_pence"]), "kind": row["kind"]}


def routes(ordering):
    def list_menu():
        return 200, {"items": [item_json(row) for row in ordering.list_menu()]}

    def change_menu_item(id, body):
        return 200, item_json(ordering.change_menu_item(id, body["name"], body["price"], body["kind"]))

    def place_order(body):
        try:
            order = ordering.place_order(body.get("customer"), body.get("items") or [])
        except InvalidOrder as error:
            raise HttpError(400, str(error))
        return 201, {"id": order["id"], "customer": order["customer"], "items": order["items"],
                     "total": money(order["total_pence"]), "stamps": order["stamps"],
                     "free_drinks": order["free_drinks"]}

    def get_order(id):
        order = ordering.get_order(id)
        if order is None:
            raise HttpError(404, "no such order")
        return 200, {"id": order["id"], "customer": order["customer"], "items": order["items"],
                     "total": money(order["total_pence"])}

    return [
        Route("GET", "/menu", list_menu, "ordering"),
        Route("PUT", "/menu/{id}", change_menu_item, "ordering"),
        Route("POST", "/orders", place_order, "ordering"),
        Route("GET", "/orders/{id}", get_order, "ordering"),
    ]
