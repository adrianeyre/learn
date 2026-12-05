"""The shapes of what goes in and out of the API. FastAPI checks every request against these, answers 422 if
one doesn't fit, and sends back only the fields a response model lists."""

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

Status = Literal["placed", "brewing", "ready", "collected"]


class Money(BaseModel):
    amount: str = Field(examples=["5.80"], description="Pounds and pence, as a string so it's never rounded")
    currency: Literal["GBP"] = "GBP"

    @classmethod
    def from_pence(cls, pence: int) -> "Money":
        return cls(amount=f"{pence // 100}.{pence % 100:02d}")


class MenuItem(BaseModel):
    id: str
    name: str
    price: Money


class Menu(BaseModel):
    items: list[MenuItem]


class NewOrderLine(BaseModel):
    model_config = ConfigDict(extra="forbid")
    item_id: str = Field(examples=["latte"])
    quantity: int = Field(default=1, ge=1, le=20)


class NewOrder(BaseModel):
    model_config = ConfigDict(extra="forbid")
    customer_id: str = Field(examples=["C42"])
    lines: list[NewOrderLine] = Field(min_length=1)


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
    status: Status
    placed_at: datetime


class OrderList(BaseModel):
    items: list[Order]


class OrderPage(BaseModel):
    items: list[Order]
    next: str | None = Field(description="The URL of the next page, or null on the last page")


class StatusChange(BaseModel):
    model_config = ConfigDict(extra="forbid")
    status: Status


class CustomerDetails(BaseModel):
    model_config = ConfigDict(extra="forbid")
    name: str = Field(min_length=1)
    email: str


class Customer(CustomerDetails):
    id: str


# Version 2 -------------------------------------------------------------------------------------------------------
# The one breaking change: an order names its customer, instead of giving only their id.


class CustomerRef(BaseModel):
    id: str
    name: str


class OrderV2(BaseModel):
    id: int
    customer: CustomerRef
    lines: list[OrderLine]
    total: Money
    status: Status
    placed_at: datetime


class OrderPageV2(BaseModel):
    items: list[OrderV2]
    next: str | None = Field(description="The URL of the next page, or null on the last page")
