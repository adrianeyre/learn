import contextlib
import io
from itertools import cycle

from cafe.app import build_cafe
from cafe.messages import PlaceOrder
from cafe.queues import WorkQueue

DRINKS = ["latte", "tea", "espresso", "latte", "latte", "tea"]
BARISTAS = ["Bea", "Sam", "Kit"]


def rush(orders, baristas):
    """A morning rush: lots of orders at once. Shows publish/subscribe and a work queue side by side."""
    cafe = build_cafe()
    bus = cafe["bus"]

    # In a rush, the kitchen puts drinks on a queue for the baristas instead of making them itself.
    cafe["kitchen"].queue = WorkQueue()
    with contextlib.redirect_stdout(io.StringIO()):
        for _, drink in zip(range(orders), cycle(DRINKS)):
            bus.send(PlaceOrder((drink,)))

    print(f"{orders} orders placed. Publish/subscribe: every subscriber got its own copy of every OrderPlaced event.")
    received = {name: count for (event, name), count in bus.delivered.items() if event == "OrderPlaced"}
    print("  " + ", ".join(f"{name} got {count}" for name, count in received.items()))
    team = BARISTAS[:baristas]
    print(f"Work queue: {orders} drinks shared by {len(team)} barista{'s' if len(team) > 1 else ''}. Each drink goes to one of them.")
    done, minutes = cafe["kitchen"].queue.work(team)
    print("  " + ", ".join(f"{who} made {count}" for who, count in done.items()) + f". All done after {minutes} minutes.")
