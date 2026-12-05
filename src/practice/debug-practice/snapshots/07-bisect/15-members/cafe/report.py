"""The end-of-day report: takings, discounts, loyalty points, top sellers and the busiest hour."""

from collections import Counter

from cafe.loyalty import normalise, points_for
from cafe.menu import format_price
from cafe.orders import Order
from cafe.till import CAFE_TIME, checkout


def top_sellers(orders: list[Order], how_many: int = 3) -> list[tuple[str, int]]:
    """The best-selling items, most sold first; items that sold the same number come in A to Z order."""
    sold: Counter[str] = Counter()
    for order in orders:
        for line in order.lines:
            sold[line.item] += line.qty
    return sorted(sold.items(), key=lambda pair: (-pair[1], pair[0]))[:how_many]


def busiest_hour(orders: list[Order]) -> int:
    """The hour (café time) with the most orders; the earliest wins a tie."""
    per_hour = Counter(order.placed_at.astimezone(CAFE_TIME).hour for order in orders)
    return min(per_hour, key=lambda hour: (-per_hour[hour], hour))


def daily_report(orders: list[Order]) -> str:
    bills = [checkout(order) for order in orders]
    takings = sum(bill.total for bill in bills)
    discounts = sum(bill.discounts for bill in bills)
    points = sum(points_for(bill.total) for order, bill in zip(orders, bills) if order.card)
    day = orders[0].placed_at.astimezone(CAFE_TIME).date()
    sellers = ", ".join(f"{item} ({count})" for item, count in top_sellers(orders))
    return "\n".join(
        [
            f"Day report for {day}",
            f"Orders:        {len(orders)}",
            f"Items sold:    {sum(line.qty for order in orders for line in order.lines)}",
            f"Takings:       {format_price(takings)}",
            f"Discounts:     {format_price(discounts)}",
            f"Points given:  {points}",
            f"Members:       {len({normalise(order.card) for order in orders if order.card})}",
            f"Top sellers:   {sellers}",
            f"Busiest hour:  {busiest_hour(orders):02d}:00",
        ]
    )
