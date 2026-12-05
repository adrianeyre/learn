"""The Learn Café loyalty card: a stamp for every drink, and a free drink for every ten stamps."""

from dataclasses import dataclass

from cafe.menu import is_drink

STAMPS_FOR_A_FREE_DRINK = 10


@dataclass
class LoyaltyCard:
    """One customer's loyalty card: its stamps, and the free drinks they've earned."""

    number: str
    name: str
    stamps: int = 0
    free_drinks: int = 0


cards: dict[str, LoyaltyCard] = {}


def new_card(number: str, name: str) -> LoyaltyCard:
    """Give a customer a new card with no stamps, and return it."""
    card = LoyaltyCard(number, name)
    cards[number] = card
    return card


def find_card(number: str) -> LoyaltyCard | None:
    """Return the card with this number, or None if there isn't one."""
    return cards.get(number)


def add_stamps(card: LoyaltyCard, order: dict[str, int]) -> None:
    """Add a stamp to the card for every drink in the order.

    Every tenth stamp is swapped for a free drink, and the card starts again from no stamps.
    """
    card.stamps += sum(quantity for item, quantity in order.items() if is_drink(item))
    while card.stamps >= STAMPS_FOR_A_FREE_DRINK:
        card.stamps -= STAMPS_FOR_A_FREE_DRINK
        card.free_drinks += 1


def redeem_free_drink(card: LoyaltyCard | None) -> bool:
    """Use up one of the card's free drinks.

    Return True if there was one to use, or False if there wasn't (or there's no card).
    """
    if card is None or card.free_drinks == 0:
        return False
    card.free_drinks -= 1
    return True
