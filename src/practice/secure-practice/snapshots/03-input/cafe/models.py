"""The shapes of what goes in and out of the API. FastAPI checks every request against these, and answers 422 if
one doesn't fit."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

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


# Never trust input: everything a client sends is checked against what the café allows, and anything else is
# turned away with 422. extra="forbid" turns away fields we don't expect, such as a "price" of the client's own.


class NewOrderLine(BaseModel):
    model_config = ConfigDict(extra="forbid")
    item_id: str = Field(max_length=30, pattern=r"^[a-z-]+$")  # only the letters a menu id can have
    quantity: int = Field(default=1, ge=1, le=20)  # at least 1, and no more than the café can make at once


class NewOrder(BaseModel):
    model_config = ConfigDict(extra="forbid")
    lines: list[NewOrderLine] = Field(min_length=1, max_length=20)
    note: str = Field(default="", max_length=200)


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
