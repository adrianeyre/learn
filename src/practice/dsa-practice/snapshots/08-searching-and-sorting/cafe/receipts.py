"""Receipts, kept in the order they were printed (so their numbers only ever go up)."""

import bisect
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
    # bisect_left finds where `number` would go in the sorted receipts, in about log2(n) steps.
    i = bisect.bisect_left(receipts, number, key=lambda receipt: receipt.number)
    if i < len(receipts) and receipts[i].number == number:
        return receipts[i]
    return None


def receipts_by_customer(receipts):
    """The receipts grouped by customer, each customer's still in the order they were printed."""
    # sorted() is stable: receipts for the same customer keep the order they were already in.
    return sorted(receipts, key=lambda receipt: receipt.customer)
