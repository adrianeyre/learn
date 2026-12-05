"""Builds the café's database from scratch: every migration, then the sample data in seed.sql.

    python -m cafe.build              makes cafe.db, replacing it if it's there
    python -m cafe.build test.db      makes another file instead
    python -m cafe.build --big        makes big.db: the café plus 2,000 more customers and 100,000 more orders,
                                      enough rows for an index to matter (Lesson 6)
"""

import argparse
import sys
from pathlib import Path

from cafe.db import DEFAULT_PATH, connect
from cafe.migrate import migrate
from cafe.samples import add_sample_orders

SEED = Path(__file__).resolve().parent.parent / "seed.sql"
TABLES = [("customers", "customers"), ("menu_items", "menu items"), ("orders", "orders"), ("order_lines", "order lines")]


def build(path=DEFAULT_PATH, big=False):
    """Make a fresh café database at `path` and return a connection to it."""
    for leftover in (Path(path), Path(f"{path}-journal")):
        leftover.unlink(missing_ok=True)
    conn = connect(path)
    migrate(conn)
    conn.execute("BEGIN")
    conn.executescript(SEED.read_text(encoding="utf-8"))
    conn.execute("COMMIT")
    if big:
        add_sample_orders(conn)
    return conn


def counts(conn):
    """How many rows each of the café's main tables has, as one line of text."""
    parts = []
    for table, label in TABLES:
        (number,) = conn.execute(f"SELECT count(*) FROM {table}").fetchone()
        parts.append(f"{number:,} {label}")
    return ", ".join(parts)


def main(argv=None):
    parser = argparse.ArgumentParser(prog="python -m cafe.build", description="Build the café's database.")
    parser.add_argument("path", nargs="?", help="the file to make (default: cafe.db, or big.db with --big)")
    parser.add_argument("--big", action="store_true", help="add 100,000 made-up orders, for Lesson 6")
    args = parser.parse_args(argv)
    path = args.path or ("big.db" if args.big else DEFAULT_PATH)
    conn = build(path, big=args.big)
    print(f"Built {path}: {counts(conn)}.")
    conn.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
