"""Discounts. Each one is a strategy: an object with an apply method that works out the new total."""


class NoDiscount:
    name = "no discount"

    def apply(self, subtotal):
        return subtotal


class HappyHour:
    """20% off, from 3pm to 5pm."""

    name = "happy hour"

    def apply(self, subtotal):
        return subtotal - subtotal * 20 // 100


class Loyalty:
    """£1 off for loyalty card holders."""

    name = "loyalty"

    def apply(self, subtotal):
        return max(subtotal - 100, 0)


class Staff:
    """Staff pay half price."""

    name = "staff"

    def apply(self, subtotal):
        return subtotal // 2


class Student:
    """10% off with a student card."""

    name = "student"

    def apply(self, subtotal):
        return subtotal - subtotal * 10 // 100
