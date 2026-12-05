"""The till: works out what an order costs, step by step, from the price of each line to the total."""

import logging
from dataclasses import dataclass
from datetime import datetime
from zoneinfo import ZoneInfo

from cafe.menu import DRINKS, find
from cafe.orders import Line, Order

CAFE_TIME = ZoneInfo("Europe/London")  # the café's clocks, whatever time zone the computer is in
HAPPY_HOUR = range(15, 17)  # 3pm to 5pm, café time: 30% off drinks
MEAL_DEAL = 50  # 50p off for each coffee bought with a pastry
VOUCHERS = {"STUDENT10": 10, "FRIENDS20": 20}  # percent off what's left to pay

log = logging.getLogger(__name__)


@dataclass(frozen=True)
class Bill:
    subtotal: int
    meal_deal: int
    happy_hour: int
    voucher: int

    @property
    def discounts(self) -> int:
        return self.meal_deal + self.happy_hour + self.voucher

    @property
    def total(self) -> int:
        return self.subtotal - self.discounts


def line_total(line: Line) -> int:
    return find(line.item).price * line.qty


def subtotal(lines: tuple[Line, ...]) -> int:
    return sum(line_total(line) for line in lines)


def meal_deal(lines: tuple[Line, ...]) -> int:
    """50p off for each coffee and pastry pair: 3 coffees and 1 pastry make 1 pair."""
    coffees = sum(line.qty for line in lines if find(line.item).section == "coffee")
    pastries = sum(line.qty for line in lines if find(line.item).section == "pastry")
    pairs = min(coffees, pastries)
    log.debug("meal deal: coffees=%d pastries=%d pairs=%d", coffees, pastries, pairs)
    return pairs * MEAL_DEAL


def is_happy_hour(placed_at: datetime) -> bool:
    return placed_at.astimezone(CAFE_TIME).hour in HAPPY_HOUR


def happy_hour(order: Order) -> int:
    """30% off drinks ordered in happy hour, rounded down to the penny."""
    if not is_happy_hour(order.placed_at):
        return 0
    drinks = sum(line_total(line) for line in order.lines if find(line.item).section in DRINKS)
    return drinks * 30 // 100


def voucher_discount(code: str | None, amount: int) -> int:
    if code is None:
        return 0
    return amount * VOUCHERS[code] // 100


def checkout(order: Order) -> Bill:
    """The order's bill: the subtotal, then the meal deal, happy hour and voucher discounts, in that order."""
    before = subtotal(order.lines)
    deal = meal_deal(order.lines)
    happy = happy_hour(order)
    voucher = voucher_discount(order.voucher, before - deal - happy)
    log.debug(
        "order %d: subtotal=%d meal_deal=%d happy_hour=%d voucher=%d total=%d",
        order.number, before, deal, happy, voucher, before - deal - happy - voucher,
    )
    return Bill(before, deal, happy, voucher)
