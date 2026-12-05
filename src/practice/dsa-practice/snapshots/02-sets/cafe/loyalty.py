"""The loyalty club: who's a member, and the leaderboard of points."""

from cafe.samples import member_cards


class LoyaltyClub:
    def __init__(self, cards=()):
        self.members = set(cards)  # loyalty card numbers, such as "LC-00042": a set finds one in a single step
        self.points = {}  # card number -> points

    @classmethod
    def with_members(cls, count):
        """A club with `count` members, LC-00000 upwards."""
        return cls(member_cards(count))

    def join(self, card):
        if not self.is_member(card):
            self.members.add(card)

    def is_member(self, card):
        return card in self.members

    def add_points(self, card, points):
        if not self.is_member(card):
            raise KeyError(f"{card} isn't a member")
        self.points[card] = self.points.get(card, 0) + points

    def leaderboard(self, top=3):
        """The `top` members with the most points, as (card, points), highest first."""
        ranked = sorted(self.points.items(), key=lambda pair: pair[1], reverse=True)
        return ranked[:top]
