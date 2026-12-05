"""The shapes of what goes in and out of the API. FastAPI checks every request against these, and answers 422 if
one doesn't fit."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel

Status = Literal["placed", "brewing", "ready", "collected"]


class Money(BaseModel):
    amount: str
    currency: Literal["GBP"] = "GBP"

    @classmethod
    def from_pence(cls, pence: int) -> "Money":
        sign = "-" if pence < 0 else ""
        return cls(amount=f"{sign}{abs(pence) // 100}.{abs(pence) % 100:02d}")


class MenuItem(BaseModel):
    id: str
    name: str
    price: Money


class Menu(BaseModel):
    items: list[MenuItem]


class Login(BaseModel):
    email: str
    password: str


class Token(BaseModel):
    token: str
    token_type: Literal["bearer"] = "bearer"


class NewOrderLine(BaseModel):
    item_id: str
    quantity: int = 1


class NewOrder(BaseModel):
    lines: list[NewOrderLine]
    note: str = ""


class OrderLine(BaseModel):
    item_id: str
    name: str
    quantity: int
    line_total: Money


class Order(BaseModel):
    id: int
    customer_id: str
    lines: list[OrderLine]
    total: Money
    note: str
    status: Status
    placed_at: datetime
