"""The drinks the café makes, and how long each one waits on the coffee machine."""

DRINKS = ("latte", "flat white", "cappuccino", "tea", "mocha", "hot chocolate", "cold brew")

# Every drink waits 0.2 seconds on the machine, except cold brew, which takes its time.
BREW_SECONDS = 0.2
SLOW_DRINKS = {"cold brew": 2.0}


def brew_seconds(drink: str) -> float:
    """How long a drink waits on the machine, in seconds."""
    return SLOW_DRINKS.get(drink, BREW_SECONDS)
