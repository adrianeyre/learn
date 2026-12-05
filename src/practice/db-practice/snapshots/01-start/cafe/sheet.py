"""The café's old spreadsheet, files/orders.csv, as one wide table, and splitting it into tidy tables (Lesson 5).

    python -m cafe.sheet               makes sheet.db: the spreadsheet as the table order_sheet, with the café's
                                       own tables beside it, empty
    python -m cafe.sheet --normalise   does the same, then fills the café's tables from order_sheet

order_sheet has one row for each item ordered, so every row repeats the customer's name and email, and the item's
category and price: the same fact, stored again and again.
"""

import argparse
import sys
from pathlib import Path

from cafe.db import connect
from cafe.files import ORDERS_CSV, read_rows
from cafe.migrate import migrate

SHEET_TABLE = """
CREATE TABLE order_sheet (
  order_id       INTEGER NOT NULL,
  placed_at      TEXT    NOT NULL,
  customer_name  TEXT    NOT NULL,
  customer_email TEXT    NOT NULL,
  item           TEXT    NOT NULL,
  category       TEXT    NOT NULL,
  price_pence    INTEGER NOT NULL,
  quantity       INTEGER NOT NULL
) STRICT
"""


def load_sheet(conn, path=ORDERS_CSV):
    """Copy the spreadsheet into the table order_sheet, one row for each row of the file."""
    conn.execute(SHEET_TABLE)
    conn.executemany(
        "INSERT INTO order_sheet VALUES (:order_id, :placed_at, :customer_name, :customer_email, :item, :category,"
        " :price_pence, :quantity)",
        [
            {**row, "order_id": int(row["order_id"]), "price_pence": int(row["price_pence"]), "quantity": int(row["quantity"])}
            for row in read_rows(path)
        ],
    )


def make_sheet_db(path="sheet.db"):
    """A new database with order_sheet full and the café's tables (customers, orders and so on) empty."""
    Path(path).unlink(missing_ok=True)
    conn = connect(path)
    migrate(conn)
    load_sheet(conn)
    return conn


def normalise(conn):
    """Fill customers, menu_items, orders and order_lines from order_sheet, storing each fact once."""
    raise NotImplementedError("Lesson 5 builds this: see README.md")


def main(argv=None):
    parser = argparse.ArgumentParser(prog="python -m cafe.sheet", description="The spreadsheet as a table.")
    parser.add_argument("path", nargs="?", default="sheet.db", help="the file to make (default: sheet.db)")
    parser.add_argument("--normalise", action="store_true", help="fill the café's tables from order_sheet")
    args = parser.parse_args(argv)
    conn = make_sheet_db(args.path)
    (rows,) = conn.execute("SELECT count(*) FROM order_sheet").fetchone()
    print(f"Made {args.path}: order_sheet has {rows} rows.")
    if args.normalise:
        normalise(conn)
        for table in ("customers", "menu_items", "orders", "order_lines"):
            (count,) = conn.execute(f"SELECT count(*) FROM {table}").fetchone()
            print(f"  {table:<12} {count} rows")
    return 0


if __name__ == "__main__":
    sys.exit(main())
