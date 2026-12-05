# loyalty cards
import json

dict_cards = {}
hooks = []   # functions to call when someone gets a free drink, e.g. to send an email one day


class crd:
    def __init__(self, n, nm, tier = "standard", currency = "GBP"):
        self.n = n
        self.nm = nm
        self.s = 0   # number of stamps
        self.fd = 0
        self.tier = tier   # only standard for now, gold and platinum coming soon
        self.currency = currency
        self.history = []


class RewardRule:
    # base class for reward rules, so we can add new kinds of reward later
    def stamps_for(self, x, q):
        raise NotImplementedError


class DrinkRule(RewardRule):
    def stamps_for(self, x, q):
        if x in ['latte', 'flat white', 'tea', 'hot chocolate']: return q
        return 0


rules = [DrinkRule()]


def new(n, nm):
    c = crd(n, nm); dict_cards[n] = c
    return c


def find(n):
    if n in dict_cards:
        return dict_cards[n]
    return None


def stamp(c, o):
    # add the stamps
    for x in o:
        for r in rules:
            got = r.stamps_for(x, o[x])
            if got > 0:
                for i in range(got):
                    c.s = c.s + 1
                    if c.s == 10:
                        c.s = 0   # start a new card
                        c.fd = c.fd + 1
                        for h in hooks:
                            h(c)
    c.history.append(dict(o))


def useFD(c):
    # use a free drink
    if c != None:
        if c.fd > 0:
            c.fd = c.fd - 1
            return True
        else:
            return False
    else:
        return False
