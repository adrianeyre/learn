"""Lesson 4: the agent's tools. `@tool` reads each function's name, type hints and docstring to describe it."""

from langchain_core.tools import tool
from langgraph.config import get_stream_writer

from cafe import shop


@tool
def check_stock(item: str) -> str:
    """How many of a menu item are left. Only looks: it doesn't save any."""
    return f"{shop.current.left(item)} × {item} left"


@tool
def find_table(people: int, time: str) -> str:
    """The smallest free table for a number of people. `time` is 24-hour, such as 19:00. Doesn't book it."""
    table = shop.current.free_table(people, time)
    return f"{table} is free at {time}" if table else f"no free table for {people} at {time}"


@tool
def book_table(table: str, time: str, name: str) -> str:
    """Book a table that find_table said is free."""
    shop.current.book(table, time, name)
    return f"booked {table} at {time} for {name}"


@tool
def place_order(customer: str, item: str, quantity: int) -> str:
    """Order some of one menu item for a customer. They pay at the counter."""
    tell_customer = get_stream_writer()  # sends progress to anyone streaming in "custom" mode (Lesson 9)
    tell_customer("Asking the kitchen…")
    order_id = shop.current.place_order(customer, {item: quantity})
    tell_customer("The kitchen has your order.")
    return f"order {order_id}: {quantity} × {item}, {shop.pounds(shop.current.order(order_id)['total'])}"


@tool
def refund_order(order_id: str, amount_pence: int, reason: str) -> str:
    """Refund money to the card that paid for an order."""
    shop.current.refund(order_id, amount_pence)
    return f"refunded {shop.pounds(amount_pence)} on {order_id}"


TOOLS = [check_stock, find_table, book_table, place_order, refund_order]
