"""Receipts, kept in the order they were printed (so their numbers only ever go up)."""

from dataclasses import dataclass


@dataclass(frozen=True)
class Receipt:
    number: int
    customer: str
    total: int  # in pence


def find_receipt(receipts, number):
    """The receipt with this number, or None: checks every receipt in turn (linear search)."""
    for receipt in receipts:
        if receipt.number == number:
            return receipt
    return None


def find_receipt_fast(receipts, number):
    """The same as find_receipt, but halving the sorted receipts each time (binary search)."""
    raise NotImplementedError("Lesson 7 builds this: see README.md")


def receipts_by_customer(receipts):
    """The receipts grouped by customer, each customer's still in the order they were printed."""
    raise NotImplementedError("Lesson 7 builds this: see README.md")
