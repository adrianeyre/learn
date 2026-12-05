"""The café's daily sales report: what sold today, and how much it took."""

import csv
from datetime import datetime

from cafe import menu

WIDTH = 32

# The day's running totals. The functions below all change them.
sold = {}  # item -> how many were sold
takings = {}  # item -> pence taken
grand_total = 0


def load_sales(path, sales=[]):
    """Read every line of every receipt in a sales file."""
    with open(path, newline="") as file:
        for row in csv.DictReader(file):
            row["item"] = row["item"].strip().lower()
            row["quantity"] = int(row["quantity"])
            sales.append(row)
    return sales


def price_line(item, quantity, discount):
    """Price one line of a receipt, in pence, and add it to the day's totals."""
    global grand_total
    prices = menu.load_prices()
    cost = prices[item] * quantity
    if discount == "STAFF":
        cost = round(cost * 0.75)
    elif discount == "STUDENT":
        cost = round(cost * 0.9)
    elif discount == "TWOFORONE":
        cost = prices[item] * (quantity - quantity // 2)
    sold[item] = sold.get(item, 0) + quantity
    takings[item] = takings.get(item, 0) + cost
    grand_total = grand_total + cost
    with open("audit.log", "a") as log:
        log.write(f"{item},{quantity},{discount},{cost}\n")
    return cost


def biggest_order(sales):
    """The receipt line with the most items on it."""
    sales.sort(key=lambda sale: sale["quantity"], reverse=True)
    return sales[0]


def best_seller():
    """The item that sold the most today."""
    best = None
    for item in sold:
        if best is None or sold[item] > sold[best]:
            best = item
    return best


def money(pence):
    """Show an amount of pence as pounds, such as £3.20."""
    return f"£{pence / 100:.2f}"


def row(label, value):
    """One line of the report: a label on the left, and a value on the right."""
    return f"{label} {value:>{WIDTH - len(label) - 1}}"


def item_lines():
    """A line for every item sold, in alphabetical order."""
    lines = []
    for item in sorted(sold):
        lines.append(row(f"{item.capitalize()} x{sold[item]}", money(takings[item])))
    return lines


def daily_report(path):
    """Print the daily sales report for a sales file."""
    sales = load_sales(path)
    receipts = []
    discounted = 0
    for sale in sales:
        price_line(sale["item"], sale["quantity"], sale["discount"])
        if sale["receipt"] not in receipts:
            receipts.append(sale["receipt"])
        if sale["discount"]:
            discounted = discounted + 1
    biggest = biggest_order(sales)
    print("LEARN CAFE DAILY SALES")
    print(row("First sale", sales[0]["time"]))
    print(row("Receipts", str(len(receipts))))
    for line in item_lines():
        print(line)
    print(row("Total", money(grand_total)))
    print(row("Discounted lines", str(discounted)))
    print(row("Best seller", best_seller()))
    print(row("Biggest order", f"{biggest['receipt']} {biggest['item']} x{biggest['quantity']}"))
    print(f"Printed {datetime.now():%Y-%m-%d %H:%M}")
