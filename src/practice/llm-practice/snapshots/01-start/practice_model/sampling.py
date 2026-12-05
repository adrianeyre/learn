"""Choosing the next token from a list of probabilities: temperature, top-p and a seed.

- **Temperature** reshapes the probabilities before choosing. Below 1 the likely tokens get even likelier; above 1
  the list flattens out, so unlikely tokens get chosen more often. At 0 the model always takes the most likely
  token ("greedy"), so the output never changes.
- **Top-p** (nucleus sampling) keeps only the most likely tokens whose probabilities add up to p, and throws the
  long tail away before choosing.
- The **seed** starts the random number generator. The same seed gives the same choices every time, which is how
  the Practice Model gives the same output on every computer.
"""

from __future__ import annotations

import random


def apply_temperature(probabilities: dict[str, float], temperature: float) -> dict[str, float]:
    """Reshape probabilities for a temperature (0 means: all the weight on the most likely token)."""
    if temperature < 0:
        raise ValueError("temperature can't be below 0")
    if not probabilities:
        return {}
    if temperature == 0:
        best = max(probabilities, key=lambda token: probabilities[token])
        return {token: (1.0 if token == best else 0.0) for token in probabilities}
    weights = {token: p ** (1 / temperature) for token, p in probabilities.items()}
    total = sum(weights.values())
    return {token: w / total for token, w in weights.items()}


def apply_top_p(probabilities: dict[str, float], top_p: float) -> dict[str, float]:
    """Keep the smallest set of most likely tokens whose probabilities add up to at least top_p."""
    if not 0 < top_p <= 1:
        raise ValueError("top_p must be more than 0 and at most 1")
    kept: dict[str, float] = {}
    total = 0.0
    for token, p in sorted(probabilities.items(), key=lambda item: -item[1]):
        if p == 0:
            break
        kept[token] = p
        total += p
        if total >= top_p - 1e-9:
            break
    return {token: p / total for token, p in kept.items()}


def choose(probabilities: dict[str, float], rng: random.Random) -> str:
    """Pick one token at random, in proportion to its probability."""
    ranked = sorted(probabilities.items(), key=lambda item: -item[1])
    point = rng.random()
    running = 0.0
    for token, p in ranked:
        running += p
        if point < running:
            return token
    return ranked[-1][0]
