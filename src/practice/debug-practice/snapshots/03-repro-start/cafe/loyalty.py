"""The loyalty club: one point for every whole pound spent, on cards numbered like LC-0042."""


def points_for(total: int) -> int:
    """Points for a bill of `total` pence: one for every whole pound, so £12.90 earns 12."""
    return total // 100


class LoyaltyClub:
    def __init__(self) -> None:
        self.points: dict[str, int] = {}

    def add(self, card: str, points: int) -> None:
        self.points[card] = self.points.get(card, 0) + points

    def balance(self, card: str) -> int:
        return self.points.get(card, 0)
