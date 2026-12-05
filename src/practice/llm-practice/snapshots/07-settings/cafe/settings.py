"""Sampling settings for each job the assistant does.

Writing a menu description should be varied and lively, so it samples with a higher temperature. Reading an order
must give the same answer every time, so it takes the likeliest token (temperature 0). Choosing the settings for the
task, and writing them down in one place, is better than one setting for everything.
"""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True)
class Sampling:
    temperature: float
    top_p: float


SETTINGS = {
    "menu-description": Sampling(temperature=0.9, top_p=0.95),
    "order-reading": Sampling(temperature=0.0, top_p=1.0),
}
