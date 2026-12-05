"""The café's daily sales report: what sold today, and how much it took."""

from dataclasses import dataclass, replace
from datetime import datetime
from functools import partial, reduce
from itertools import groupby

from cafe import menu
from cafe.pricing import line_price
from cafe.sales import read_sales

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


# A summary of no sales at all: where adding up the day starts.
NOTHING_SOLD = Summary(first_sale="", receipts=0, sold={}, takings={}, total=0, discounted=0, biggest=None)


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
    """Pair every line of every receipt with what it cost, one at a time, as they're needed."""
    return ((sale, sale_price(prices, sale)) for sale in sales)


def add_to(totals, item, amount):
    """A new dictionary like totals, with amount added to item's total."""
    return {**totals, item: totals.get(item, 0) + amount}


def add_line(summary, priced_sale):
    """A new summary like summary, with one more priced line of a receipt added in."""
    sale, cost = priced_sale
    bigger = summary.biggest is None or sale.quantity > summary.biggest.quantity
    return replace(
        summary,
        first_sale=summary.first_sale or sale.time,
        sold=add_to(summary.sold, sale.item, sale.quantity),
        takings=add_to(summary.takings, sale.item, cost),
        total=summary.total + cost,
        discounted=summary.discounted + (1 if sale.discount else 0),
        biggest=sale if bigger else summary.biggest,
    )


def add_receipt(summary, receipt_and_lines):
    """A new summary like summary, with one more receipt's lines added in."""
    _, lines = receipt_and_lines
    return reduce(add_line, lines, replace(summary, receipts=summary.receipts + 1))


def summarise(priced):
    """Summarise a stream of priced sales in one pass, holding only the running totals.

    groupby puts the lines that sit next to each other with the same receipt number into one receipt.
    """
    return reduce(add_receipt, groupby(priced, key=lambda pair: pair[0].receipt), NOTHING_SOLD)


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


def daily_report(*paths):
    """Print the sales report for one or more sales files, reading each line only when it's needed."""
    prices = menu.load_prices()
    write_audit(price_all(prices, read_sales(*paths)))
    for line in pipe(read_sales(*paths), partial(price_all, prices), report_lines):
        print(line)
    print(f"Printed {datetime.now():%Y-%m-%d %H:%M}")
