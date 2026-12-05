"""The manager's dashboard: the read side of CQRS (Command Query Responsibility Segregation).

The write side takes commands, checks them and records events. The read side is a separate model, shaped for the
questions people ask: here, how many orders, how much money, and what sold. A projector builds it from the events
and saves it in dashboard.json. Reading the dashboard never touches the event store, so it's quick, but it is only
as up to date as the last time the projector ran.
"""

import json
import os

from cafe.menu import money

EMPTY = {"position": None, "orders": 0, "takings": 0, "sold": {}}


def load(path):
    if not os.path.exists(path):
        return dict(EMPTY, sold={})
    with open(path, encoding="utf-8") as file:
        return json.load(file)


def save(path, dashboard):
    with open(path, "w", encoding="utf-8") as file:
        json.dump(dashboard, file, indent=2)
        file.write("\n")


def apply(dashboard, record):
    """Updates the dashboard with one event. Events it doesn't care about only move its position on."""
    if record["type"] == "OrderPlaced":
        dashboard["orders"] += 1
        dashboard["takings"] += record["data"]["total"]
        for item, price in record["data"]["items"]:
            dashboard["sold"][item] = dashboard["sold"].get(item, 0) + 1
    dashboard["position"] = record["id"]


def project(store, path):
    """Applies every event the dashboard hasn't seen yet, then saves it. Returns how many it applied."""
    dashboard = load(path)
    ids = [r["id"] for r in store.records]
    start = ids.index(dashboard["position"]) + 1 if dashboard["position"] else 0
    new = store.records[start:]
    for record in new:
        apply(dashboard, record)
    save(path, dashboard)
    if new:
        print(f"projector: applied {len(new)} new events ({new[0]['id']} to {new[-1]['id']})")
    else:
        print("projector: nothing new")
    return len(new)


def show(path):
    dashboard = load(path)
    sold = ", ".join(f"{item} {count}" for item, count in sorted(dashboard["sold"].items())) or "nothing yet"
    print(f"Dashboard (up to {dashboard['position']})" if dashboard["position"] else "Dashboard (no events yet)")
    print(f"  orders   {dashboard['orders']}")
    print(f"  takings  {money(dashboard['takings'])}")
    print(f"  sold     {sold}")
