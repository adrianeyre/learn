"""The Practice Model's base model: it predicts the next token, and nothing else.

A real LLM learns which token is likely to come next from billions of examples, and stores what it learned in
billions of numbers called weights. This one learns the same kind of thing in the simplest way there is: it reads
corpus.txt (a few dozen sentences about the Learn Café) and **counts** which token followed each run of up to three
tokens. To predict, it looks up the last three tokens of your text; if it never saw them, it falls back to the last
two, then the last one, then to how common each token is overall.

That makes it tiny and predictable, but it behaves like a base model in the ways that matter: it gives a probability
for every possible next token, it writes text one token at a time, and it has no list of facts, only patterns.
"""

from __future__ import annotations

import random
from collections import Counter
from dataclasses import dataclass
from pathlib import Path

from .sampling import apply_temperature, apply_top_p, choose
from .tokeniser import Token, detokenise, tokenise

CORPUS_FILE = Path(__file__).with_name("corpus.txt")
START = Token("<start>", -1)
END = Token("<end>", -2)
LONGEST_PATTERN = 3


@dataclass(frozen=True)
class Prediction:
    """The next-token probabilities for some text, and the tokens they were based on."""

    probabilities: dict[Token, float]
    based_on: tuple[Token, ...]
    seen: int


@dataclass(frozen=True)
class Step:
    """One step of generation: the token chosen and the probabilities it was chosen from."""

    chosen: Token
    probability: float
    prediction: Prediction


class BaseModel:
    """Next-token counts learned from text: which token followed each run of up to three tokens."""

    def __init__(self) -> None:
        self.counts: dict[tuple[Token, ...], Counter[Token]] = {}
        self.tokens_read = 0
        self.lines_read = 0

    @classmethod
    def pretrained(cls) -> BaseModel:
        """The Practice Model's base model, trained on corpus.txt."""
        model = cls()
        model.train(CORPUS_FILE.read_text(encoding="utf-8"))
        return model

    def train(self, text: str) -> None:
        """Read text one line at a time, counting which token follows each run of 1 to 3 tokens."""
        for line in text.splitlines():
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            tokens = [START, *tokenise(line), END]
            self.tokens_read += len(tokens) - 2
            self.lines_read += 1
            for i in range(1, len(tokens)):
                self.counts.setdefault((), Counter())[tokens[i]] += 1
                for n in range(1, LONGEST_PATTERN + 1):
                    if i - n < 0:
                        break
                    context = tuple(tokens[i - n : i])
                    self.counts.setdefault(context, Counter())[tokens[i]] += 1

    @property
    def patterns(self) -> int:
        """How many (run of tokens, next token) pairs it has counted."""
        return sum(len(counter) for context, counter in self.counts.items() if context)

    def predict(self, tokens: list[Token]) -> Prediction:
        """Probabilities for the next token after these tokens, using the longest run it has seen."""
        history = [START, *tokens]
        for n in range(min(LONGEST_PATTERN, len(history)), 0, -1):
            context = tuple(history[-n:])
            if context in self.counts:
                return self._prediction(context)
        return self._prediction(())

    def _prediction(self, context: tuple[Token, ...]) -> Prediction:
        counter = self.counts.get(context, Counter())
        seen = sum(counter.values())
        ranked = sorted(counter.items(), key=lambda item: -item[1])
        probabilities = {token: count / seen for token, count in ranked}
        return Prediction(probabilities, tuple(t for t in context if t is not START), seen)

    def generate(
        self,
        prompt: str,
        *,
        temperature: float = 1.0,
        top_p: float = 1.0,
        seed: int = 0,
        max_tokens: int = 20,
    ) -> list[Step]:
        """Write up to max_tokens tokens after the prompt, one at a time, stopping at the end of a sentence."""
        rng = random.Random(seed)
        tokens = tokenise(prompt)
        steps: list[Step] = []
        for _ in range(max_tokens):
            prediction = self.predict(tokens)
            shaped = apply_top_p(apply_temperature(prediction.probabilities, temperature), top_p)
            chosen = choose(shaped, rng)
            steps.append(Step(chosen, prediction.probabilities[chosen], prediction))
            if chosen is END or chosen == END:
                break
            tokens.append(chosen)
        return steps

    @staticmethod
    def text_of(steps: list[Step]) -> str:
        """The text the steps wrote (without the end marker)."""
        return detokenise([step.chosen for step in steps if step.chosen != END])
