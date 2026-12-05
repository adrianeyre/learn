"""Two tills sell the last Brownies at the same moment, each with its own connection (Lesson 8).

    python -m cafe.two_tills              each till reads the count, then writes count - 1: one sale is lost
    python -m cafe.two_tills --atomic     each till runs one UPDATE ... SET on_hand = on_hand - 1: both count
    python -m cafe.two_tills --immediate  each till reads and writes inside BEGIN IMMEDIATE: the second one waits

It works on a new café database in a temporary folder, so cafe.db never changes. The steps happen one at a time,
in the order printed, so you see the same thing every time you run it.
"""

import argparse
import sqlite3
import sys
import tempfile
from pathlib import Path

from cafe.build import build
from cafe.db import connect

READ = "SELECT on_hand FROM stock WHERE menu_item_id = 12"  # 12 is the Brownie


def count(conn):
    return conn.execute(READ).fetchone()[0]


def read_then_write(till_1, till_2):
    first = count(till_1)
    print(f"Till 1 reads the count: {first}")
    second = count(till_2)
    print(f"Till 2 reads the count: {second}")
    till_1.execute("UPDATE stock SET on_hand = ? WHERE menu_item_id = 12", (first - 1,))
    print(f"Till 1 sells one and writes {first - 1}")
    till_2.execute("UPDATE stock SET on_hand = ? WHERE menu_item_id = 12", (second - 1,))
    print(f"Till 2 sells one and writes {second - 1}")


def atomic(till_1, till_2):
    for name, till in (("Till 1", till_1), ("Till 2", till_2)):
        till.execute("UPDATE stock SET on_hand = on_hand - 1 WHERE menu_item_id = 12")
        print(f"{name} runs UPDATE stock SET on_hand = on_hand - 1 WHERE menu_item_id = 12")


def immediate(till_1, till_2):
    till_1.execute("BEGIN IMMEDIATE")
    print("Till 1: BEGIN IMMEDIATE")
    first = count(till_1)
    print(f"Till 1 reads the count: {first}")
    try:
        till_2.execute("BEGIN IMMEDIATE")
    except sqlite3.OperationalError as error:
        print(f"Till 2: BEGIN IMMEDIATE fails with '{error}', so Till 2 waits")
    till_1.execute("UPDATE stock SET on_hand = ? WHERE menu_item_id = 12", (first - 1,))
    till_1.execute("COMMIT")
    print(f"Till 1 sells one, writes {first - 1} and commits")
    till_2.execute("BEGIN IMMEDIATE")
    print("Till 2: BEGIN IMMEDIATE (it works now)")
    second = count(till_2)
    print(f"Till 2 reads the count: {second}")
    till_2.execute("UPDATE stock SET on_hand = ? WHERE menu_item_id = 12", (second - 1,))
    till_2.execute("COMMIT")
    print(f"Till 2 sells one, writes {second - 1} and commits")


def run(folder, how):
    path = Path(folder) / "cafe.db"
    build(path).close()
    # timeout=0: give up at once instead of waiting, so you can see when a till would have to wait.
    till_1, till_2 = connect(path, timeout=0), connect(path, timeout=0)
    print(f"Brownies in stock: {count(till_1)}")
    how(till_1, till_2)
    left = count(till_1)
    if left == 8:
        print(f"Brownies in stock: {left}. Two were sold and both count.")
    else:
        print(f"Brownies in stock: {left}. Two were sold, so it should be 8: Till 1's sale is lost.")
    till_1.close()
    till_2.close()
    return left


def main(argv=None):
    parser = argparse.ArgumentParser(prog="python -m cafe.two_tills", description="Two tills, one stock count.")
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--atomic", action="store_true", help="one UPDATE that does the sum itself")
    group.add_argument("--immediate", action="store_true", help="read and write inside BEGIN IMMEDIATE")
    args = parser.parse_args(argv)
    how = atomic if args.atomic else immediate if args.immediate else read_then_write
    with tempfile.TemporaryDirectory() as folder:
        run(folder, how)
    return 0


if __name__ == "__main__":
    sys.exit(main())
