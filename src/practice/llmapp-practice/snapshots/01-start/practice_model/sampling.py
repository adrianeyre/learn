"""Choosing between possible answers with a temperature, like a real model chooses its next token.

An authored response can list `alternatives`, each with a weight (how likely the model is to say it). At
temperature 0 the model always picks the most likely one. Higher temperatures flatten the odds, so less likely
answers come up more often. The random choice uses a seed, so the same seed always picks the same answer.
"""

from __future__ import annotations

import math
import random


def probabilities(weights: list[float], temperature: float) -> list[float]:
    """Turn weights into probabilities at a temperature (a softmax over the log-weights)."""
    if temperature <= 0:
        best = max(range(len(weights)), key=lambda i: weights[i])
        return [1.0 if i == best else 0.0 for i in range(len(weights))]
    logits = [math.log(w) / temperature for w in weights]
    top = max(logits)
    exps = [math.exp(x - top) for x in logits]
    total = sum(exps)
    return [e / total for e in exps]


def choose(weights: list[float], temperature: float, seed: int | None) -> int:
    """Pick one index. Temperature 0 always picks the highest weight; otherwise a seeded random draw."""
    odds = probabilities(weights, temperature)
    if temperature <= 0:
        return odds.index(1.0)
    return random.Random(seed).choices(range(len(weights)), weights=odds)[0]
