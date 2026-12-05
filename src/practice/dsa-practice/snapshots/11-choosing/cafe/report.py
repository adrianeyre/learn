"""The end-of-day report."""

import heapq
from collections import Counter


def daily_report(orders):
    """How many orders, how many different customers, and the three best sellers as (name, count)."""
    customers = {order.customer for order in orders}  # a set: "have we seen them?" in one step
    counts = Counter(name for order in orders for name in order.items)  # a dict of name -> count, first sold first
    best = heapq.nlargest(3, counts.items(), key=lambda pair: pair[1])  # the top 3 without sorting everything

    return {
        "orders": len(orders),
        "customers": len(customers),
        "best_sellers": best,
    }
