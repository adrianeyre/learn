"""The loyalty club: one point for every whole pound spent, on cards numbered like LC-0042."""


def points_for(total: int) -> int:
    """Points for a bill of `total` pence: one for every whole pound, so £12.90 earns 12."""
    return total // 100


def normalise(card: str) -> str:
    """' lc-0042' -> 'LC-0042': cards typed in by hand count the same as scanned ones."""
    return card.strip().upper()


class LoyaltyClub:
    def __init__(self) -> None:
        self.points: dict[str, int] = {}

    def add(self, card: str, points: int) -> None:
        card = normalise(card)
        self.points[card] = self.points.get(card, 0) + points

    def balance(self, card: str) -> int:
        return self.points.get(normalise(card), 0)
