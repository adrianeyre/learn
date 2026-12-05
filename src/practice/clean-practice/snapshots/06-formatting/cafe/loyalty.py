"""The Learn Café loyalty card: a stamp for every drink, and a free drink for every ten stamps."""

cards = {}
hooks = []  # functions to call when someone gets a free drink, e.g. to send an email one day


class LoyaltyCard:
    """One customer's loyalty card: its stamps, and the free drinks they've earned."""

    def __init__(self, number, name, tier="standard", currency="GBP"):
        self.number = number
        self.name = name
        self.stamps = 0
        self.free_drinks = 0
        self.tier = tier  # only standard for now, gold and platinum coming soon
        self.currency = currency
        self.history = []


class RewardRule:
    # base class for reward rules, so we can add new kinds of reward later
    def stamps_for(self, item, quantity):
        raise NotImplementedError


class DrinkRule(RewardRule):
    def stamps_for(self, item, quantity):
        if item in ["latte", "flat white", "tea", "hot chocolate"]:
            return quantity
        return 0


rules = [DrinkRule()]


def new_card(number, name):
    """Give a customer a new card with no stamps, and return it."""
    card = LoyaltyCard(number, name)
    cards[number] = card
    return card


def find_card(number):
    """Return the card with this number, or None if there isn't one."""
    if number in cards:
        return cards[number]
    return None


def add_stamps(card, order):
    """Add a stamp to the card for every drink in the order.

    Every tenth stamp is swapped for a free drink, and the card starts again from no stamps.
    """
    for item in order:
        for rule in rules:
            earned = rule.stamps_for(item, order[item])
            if earned > 0:
                for _ in range(earned):
                    card.stamps = card.stamps + 1
                    if card.stamps == 10:
                        card.stamps = 0
                        card.free_drinks = card.free_drinks + 1
                        for hook in hooks:
                            hook(card)
    card.history.append(dict(order))


def redeem_free_drink(card):
    """Use up one of the card's free drinks.

    Return True if there was one to use, or False if there wasn't (or there's no card).
    """
    if card is not None:
        if card.free_drinks > 0:
            card.free_drinks = card.free_drinks - 1
            return True
        else:
            return False
    else:
        return False
