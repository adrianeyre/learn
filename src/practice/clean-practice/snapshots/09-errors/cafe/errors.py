"""The errors the café raises when it's asked for something it can't do."""


class CafeError(Exception):
    """Something the till can't do. The message says what, in plain words."""


class UnknownItemError(CafeError):
    """Someone ordered an item that isn't on the menu."""


class UnknownDiscountError(CafeError):
    """Someone gave a discount code the café doesn't have."""
