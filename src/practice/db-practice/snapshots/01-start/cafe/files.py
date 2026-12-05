"""The café's old way of keeping orders: one spreadsheet file, files/orders.csv, with a row for each item ordered.

    python -m cafe.files              two tills add an order to the file at the same moment
    python -m cafe.files --database   the same two orders, added to a database instead

Both work on a copy in a temporary folder, so files/orders.csv and cafe.db never change.
"""

import argparse
import csv
import shutil
import sys
import tempfile
from pathlib import Path

from cafe.build import build
from cafe.db import connect

ORDERS_CSV = Path(__file__).resolve().parent.parent / "files" / "orders.csv"
FIELDS = ["order_id", "placed_at", "customer_name", "customer_email", "item", "category", "price_pence", "quantity"]


def read_rows(path=ORDERS_CSV):
    """Every row of the file, as dictionaries of text: the file doesn't know 2 is a number."""
    with open(path, newline="", encoding="utf-8") as file:
        return list(csv.DictReader(file))


def write_rows(path, rows):
    """Write the whole file again, replacing what was there."""
    with open(path, "w", newline="", encoding="utf-8") as file:
        writer = csv.DictWriter(file, FIELDS, lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)


def count_orders(rows):
    return len({row["order_id"] for row in rows})


def sold(item, path=ORDERS_CSV):
    """How many of `item` the café has sold: read every row and add them up, in Python."""
    total = 0
    for row in read_rows(path):
        if row["item"] == item:
            total += int(row["quantity"])
    return total


def new_order(rows, name, email, item, price):
    """The row a till adds: the next order number, worked out from the rows it read."""
    number = max(int(row["order_id"]) for row in rows) + 1
    return {
        "order_id": number,
        "placed_at": "2026-04-27 08:00",
        "customer_name": name,
        "customer_email": email,
        "item": item,
        "category": "drink" if item == "Latte" else "food",
        "price_pence": price,
        "quantity": 1,
    }


def two_tills_with_a_file(folder):
    path = Path(folder) / "orders.csv"
    shutil.copy(ORDERS_CSV, path)
    print(f"The orders file has {count_orders(read_rows(path))} orders.")
    till_1 = read_rows(path)
    print(f"Till 1 opens the file and reads {count_orders(till_1)} orders.")
    till_2 = read_rows(path)
    print(f"Till 2 opens the file and reads {count_orders(till_2)} orders.")
    till_1.append(new_order(till_1, "Priya Shah", "priya@example.com", "Latte", 280))
    write_rows(path, till_1)
    print(f"Till 1 adds order {till_1[-1]['order_id']} (Priya Shah: 1 Latte) and saves the file.")
    till_2.append(new_order(till_2, "Sam Lee", "sam@example.com", "Croissant", 250))
    write_rows(path, till_2)
    print(f"Till 2 adds order {till_2[-1]['order_id']} (Sam Lee: 1 Croissant) and saves the file.")
    rows = read_rows(path)
    print(f"The file now has {count_orders(rows)} orders, not {count_orders(till_1) + 1}.", end=" ")
    print("Priya's Latte is gone, and nothing said so.")
    return rows


def two_tills_with_a_database(folder):
    path = Path(folder) / "cafe.db"
    build(path).close()
    till_1, till_2 = connect(path), connect(path)
    (count,) = till_1.execute("SELECT count(*) FROM orders").fetchone()
    print(f"The database has {count} orders. Till 1 and Till 2 both connect to it.")
    for till, name, customer, item_id, item in ((till_1, "Till 1", 1, 3, "Latte"), (till_2, "Till 2", 2, 9, "Croissant")):
        cursor = till.execute(
            "INSERT INTO orders (customer_id, placed_at) VALUES (?, '2026-04-27 08:00')", (customer,)
        )
        till.execute(
            "INSERT INTO order_lines (order_id, menu_item_id, quantity, price_pence)"
            " SELECT ?, id, 1, price_pence FROM menu_items WHERE id = ?",
            (cursor.lastrowid, item_id),
        )
        who = "Priya Shah" if customer == 1 else "Sam Lee"
        print(f"{name} adds order {cursor.lastrowid} ({who}: 1 {item}).")
    (count,) = till_1.execute("SELECT count(*) FROM orders").fetchone()
    print(f"The database now has {count} orders. The database numbered them, so both are kept.")
    till_1.close()
    till_2.close()
    return count


def main(argv=None):
    parser = argparse.ArgumentParser(prog="python -m cafe.files", description="Two tills, one file.")
    parser.add_argument("--database", action="store_true", help="use a database instead of the file")
    args = parser.parse_args(argv)
    with tempfile.TemporaryDirectory() as folder:
        if args.database:
            two_tills_with_a_database(folder)
        else:
            two_tills_with_a_file(folder)
    return 0


if __name__ == "__main__":
    sys.exit(main())
