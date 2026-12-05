"""Keeps loyalty cards in a JSON file, so they survive the till being switched off."""

import json
from datetime import date
from pathlib import Path

from loyalty.card import LoyaltyCard, never_lucky


class JsonCardStore:
    def __init__(self, path, clock=date.today, luck=never_lucky):
        self.path = Path(path)
        self.clock = clock
        self.luck = luck

    def load(self, card_id):
        data = self._read().get(card_id)
        if data is None:
            return LoyaltyCard(clock=self.clock, luck=self.luck)
        last_visit = date.fromisoformat(data["last_visit"]) if data["last_visit"] else None
        return LoyaltyCard(data["stamps"], data["rewards"], last_visit, clock=self.clock, luck=self.luck)

    def save(self, card_id, card):
        cards = self._read()
        cards[card_id] = {
            "stamps": card.stamps,
            "rewards": card.rewards,
            "last_visit": card.last_visit.isoformat() if card.last_visit else None,
        }
        self.path.write_text(json.dumps(cards, indent=2, sort_keys=True) + "\n")

    def _read(self):
        if not self.path.exists():
            return {}
        return json.loads(self.path.read_text())
