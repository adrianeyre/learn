"""The café's daily sales report: what sold today, and how much it took."""

from dataclasses import dataclass
from datetime import datetime
from functools import partial, reduce
from operator import add

from cafe import menu
from cafe.pricing import line_price
from cafe.sales import load_sales

WIDTH = 32


@dataclass(frozen=True)
class Summary:
    """Everything the report says about a day's sales."""

    first_sale: str
    receipts: int
    sold: dict
    takings: dict
    total: int
    discounted: int
    biggest: object


def pipe(value, *steps):
    """Pass value through each step in turn: pipe(x, f, g) is g(f(x))."""
    return reduce(lambda result, step: step(result), steps, value)


def compose(*steps):
    """One function that runs each step in turn: compose(f, g)(x) is g(f(x))."""
    return lambda value: pipe(value, *steps)


def sale_price(prices, sale):
    """What one line of a receipt cost, in pence."""
    return line_price(prices[sale.item], sale.quantity, sale.discount)


def price_all(prices, sales):
    """Pair every line of every receipt with what it cost."""
    return tuple(zip(sales, map(partial(sale_price, prices), sales)))


def add_to(totals, item, amount):
    """A new dictionary like totals, with amount added to item's total."""
    return {**totals, item: totals.get(item, 0) + amount}


def total_by_item(pairs):
    """Add up (item, amount) pairs into one total for each item."""
    return reduce(lambda totals, pair: add_to(totals, *pair), pairs, {})


def biggest_order(sales):
    """The receipt line with the most items on it."""
    return sorted(sales, key=lambda sale: sale.quantity, reverse=True)[0]


def summarise(priced):
    """Summarise a day's priced sales."""
    sales = tuple(sale for sale, _ in priced)
    return Summary(
        first_sale=sales[0].time,
        receipts=len({sale.receipt for sale in sales}),
        sold=total_by_item((sale.item, sale.quantity) for sale in sales),
        takings=total_by_item((sale.item, cost) for sale, cost in priced),
        total=reduce(add, (cost for _, cost in priced), 0),
        discounted=len(tuple(filter(lambda sale: sale.discount, sales))),
        biggest=biggest_order(sales),
    )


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
    return [row(f"{item.capitalize()} x{sold[item]}", money(takings[item])) for item in sorted(sold)]


def format_report(summary):
    """The lines of the report, from a summary of the day."""
    biggest = summary.biggest
    return (
        "LEARN CAFE DAILY SALES",
        row("First sale", summary.first_sale),
        row("Receipts", str(summary.receipts)),
        *item_lines(summary.sold, summary.takings),
        row("Total", money(summary.total)),
        row("Discounted lines", str(summary.discounted)),
        row("Best seller", best_seller(summary.sold)),
        row("Biggest order", f"{biggest.receipt} {biggest.item} x{biggest.quantity}"),
    )


# The pure part of the report, as one function: priced sales in, lines of text out.
report_lines = compose(summarise, format_report)


def write_audit(priced):
    """Add a line to the audit log for every priced line of a receipt."""
    with open("audit.log", "a") as log:
        for sale, cost in priced:
            log.write(f"{sale.item},{sale.quantity},{sale.discount},{cost}\n")


def daily_report(path):
    """Print the daily sales report for a sales file."""
    prices = menu.load_prices()
    priced = pipe(path, load_sales, partial(price_all, prices))
    write_audit(priced)
    for line in report_lines(priced):
        print(line)
    print(f"Printed {datetime.now():%Y-%m-%d %H:%M}")
