"""A pretend kitchen that goes wrong on purpose, the same way every time (Lesson 12). Not part of the graph."""

import asyncio
import os

from cafe import shop

MOODS = ("fine", "flaky", "silent", "down", "power-cut")


class KitchenBusy(Exception):
    """The kitchen can't take the order just now. Trying again soon may work."""


class PretendKitchen:
    def __init__(self, mood: str = "fine") -> None:
        self.mood = mood
        self.tries = 0

    async def cook(self, item: str, request_id: str | None = None) -> str:
        """Send an order to the kitchen. With a request_id, the same order is never cooked twice."""
        self.tries += 1
        if self.mood == "silent":
            print(f"  kitchen: (try {self.tries}: no answer)", flush=True)
            await asyncio.sleep(60)
        if self.mood == "down" or (self.mood == "flaky" and self.tries < 3):
            print(f"  kitchen: too busy (try {self.tries})", flush=True)
            raise KitchenBusy("the kitchen is too busy")
        seen = request_id in shop.current.requests
        order_id = shop.current.place_order("takeaway", {item: 1}, request_id)
        print(f"  kitchen: {'I already have that one' if seen else 'cooking it now'} ({order_id})", flush=True)
        if self.mood == "power-cut":
            print("  ⚡ power cut: the program stops here", flush=True)
            os._exit(1)  # no clean-up and no saving, like a real crash
        return order_id
