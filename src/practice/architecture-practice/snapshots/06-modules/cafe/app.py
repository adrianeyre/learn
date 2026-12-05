"""Puts the modules together and starts the café: one process, three modules, one database."""

import sys
import threading
from pathlib import Path

from cafe import loyalty, ordering, supplies
from cafe.database import create_database
from cafe.web import Running

DATA = Path("data")


def start(data_dir=DATA, port=0, cache_menu=0):
    db = create_database(data_dir)
    the_loyalty = loyalty.Loyalty(db)
    the_supplies = supplies.Supplies(db)
    the_ordering = ordering.Ordering(db, the_loyalty, the_supplies, cache_menu)
    routes = ordering.routes(the_ordering) + loyalty.routes(the_loyalty) + supplies.routes(the_supplies)
    return Running("cafe", routes, port, ordering=the_ordering)


def serve_forever(port, cache_menu=0):
    running = start(DATA, port, cache_menu)
    print("Starting the Learn Café...")
    print(f"  cafe     {running.url}  (ordering, loyalty, supplies)")
    print("Press Ctrl+C to stop.", flush=True)
    try:
        threading.Event().wait()
    except KeyboardInterrupt:
        running.stop()
        print("\nStopped the Learn Café.")
        sys.exit(0)
