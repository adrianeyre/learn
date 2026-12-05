"""Supplies' ports: the sockets adapters plug into."""

from dataclasses import dataclass
from enum import Enum
from typing import Protocol

from cafe.supplies.restocking import PurchaseOrder


class Status(Enum):
    CONFIRMED = "confirmed"
    AWAITING_APPROVAL = "awaiting approval"


@dataclass(frozen=True)
class Confirmation:
    """A value object: the supplier's reply to a Purchase Order, in the café's words."""

    reference: str
    status: Status

    def __str__(self):
        return f"{self.reference}, {self.status.value}"


class SupplierRefused(Exception):
    """The supplier wouldn't take a Purchase Order."""


class Supplier(Protocol):
    """A driven port: somewhere to send Purchase Orders. It speaks only Supplies' language."""

    def send(self, purchase_order: PurchaseOrder) -> Confirmation: ...
