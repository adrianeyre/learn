"""The end-of-day report."""


def daily_report(orders):
    """How many orders, how many different customers, and the three best sellers as (name, count)."""
    customers = []
    for order in orders:
        if order.customer not in customers:
            customers.append(order.customer)

    counts = []  # [name, count] pairs
    for order in orders:
        for name in order.items:
            for pair in counts:
                if pair[0] == name:
                    pair[1] += 1
                    break
            else:
                counts.append([name, 1])
    counts.sort(key=lambda pair: pair[1], reverse=True)  # ties stay in the order first sold

    return {
        "orders": len(orders),
        "customers": len(customers),
        "best_sellers": [(name, count) for name, count in counts[:3]],
    }
