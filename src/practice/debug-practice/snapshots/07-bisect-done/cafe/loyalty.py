"""The loyalty club: one point for every whole pound spent, on cards numbered like LC-0042."""


def points_for(spent: int) -> int:
    """Loyalty points for a bill of `spent` pence: one for every whole pound, so £12.90 earns 12."""
    return spent // 100


def normalise(card: str) -> str:
    """' lc-0042' -> 'LC-0042', so a typed-in card matches a scanned one."""
    return card.strip().upper()


class LoyaltyClub:
    """Every card's points, kept under the card's number in capitals."""

    def __init__(self) -> None:
        self.points: dict[str, int] = {}

    def add(self, card: str, points: int) -> None:
        card = normalise(card)
        self.points[card] = self.points.get(card, 0) + points

    def balance(self, card: str) -> int:
        return self.points.get(normalise(card), 0)
