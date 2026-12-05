"""The café's daily sales report: what sold today, and how much it took."""

from datetime import datetime
from functools import reduce
from operator import add

from cafe import menu
from cafe.pricing import line_price
from cafe.sales import load_sales

WIDTH = 32


def sale_price(prices, sale):
    """What one line of a receipt cost, in pence."""
    return line_price(prices[sale.item], sale.quantity, sale.discount)


def add_to(totals, item, amount):
    """A new dictionary like totals, with amount added to item's total."""
    return {**totals, item: totals.get(item, 0) + amount}


def total_by_item(pairs):
    """Add up (item, amount) pairs into one total for each item."""
    return reduce(lambda totals, pair: add_to(totals, *pair), pairs, {})


def write_audit(sales, costs):
    """Add a line to the audit log for every priced line of a receipt."""
    with open("audit.log", "a") as log:
        for sale, cost in zip(sales, costs):
            log.write(f"{sale.item},{sale.quantity},{sale.discount},{cost}\n")


def biggest_order(sales):
    """The receipt line with the most items on it."""
    return sorted(sales, key=lambda sale: sale.quantity, reverse=True)[0]


def best_seller(sold):
    """The item that sold the most."""
    return max(sold, key=sold.get)


def money(pence):
    """Show an amount of pence as pounds, such as £3.20."""
    return f"£{pence / 100:.2f}"


def row(label, value):
    """One line of the report: a label on the left, and a value on the right."""
    return f"{label} {value:>{WIDTH - len(label) - 1}}"


def item_lines(sold, takings):
    """A line for every item sold, in alphabetical order."""
    lines = []
    for item in sorted(sold):
        lines.append(row(f"{item.capitalize()} x{sold[item]}", money(takings[item])))
    return lines


def daily_report(path):
    """Print the daily sales report for a sales file."""
    prices = menu.load_prices()
    sales = load_sales(path)
    costs = tuple(map(lambda sale: sale_price(prices, sale), sales))
    write_audit(sales, costs)
    sold = total_by_item(map(lambda sale: (sale.item, sale.quantity), sales))
    takings = total_by_item(map(lambda sale, cost: (sale.item, cost), sales, costs))
    total = reduce(add, costs, 0)
    discounted = len(tuple(filter(lambda sale: sale.discount, sales)))
    receipts = []
    for sale in sales:
        if sale.receipt not in receipts:
            receipts.append(sale.receipt)
    biggest = biggest_order(sales)
    print("LEARN CAFE DAILY SALES")
    print(row("First sale", sales[0].time))
    print(row("Receipts", str(len(receipts))))
    for line in item_lines(sold, takings):
        print(line)
    print(row("Total", money(total)))
    print(row("Discounted lines", str(discounted)))
    print(row("Best seller", best_seller(sold)))
    print(row("Biggest order", f"{biggest.receipt} {biggest.item} x{biggest.quantity}"))
    print(f"Printed {datetime.now():%Y-%m-%d %H:%M}")
