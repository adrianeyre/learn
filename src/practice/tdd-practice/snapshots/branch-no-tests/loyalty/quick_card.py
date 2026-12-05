"""A quick loyalty card, written in a hurry and never tested.

Every 8 stamps earn a free drink.
"""

import sys

STAMPS_PER_FREE_DRINK = 8


def free_drinks(stamps):
    """How many free drinks a card with this many stamps has earned."""
    if stamps > STAMPS_PER_FREE_DRINK:
        return stamps // STAMPS_PER_FREE_DRINK
    return 0


if __name__ == "__main__":
    stamps = int(sys.argv[1])
    print(f"{stamps} stamps: {free_drinks(stamps)} free drinks")
