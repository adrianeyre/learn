"""python -m cafe suggest "TEXT": autocomplete for the app's message box, from next-token probabilities.

The app suggests the three likeliest next words as the customer types, like a phone keyboard. It's the same
prediction that drives generation, used directly.
"""

from __future__ import annotations

import argparse

from practice_model import END, BaseModel, tokenise

HELP = "Suggest the three likeliest next words as a customer types."


def suggestions(text: str, count: int = 3) -> list[str]:
    """The likeliest next tokens after the text, as words, without the end of text."""
    prediction = BaseModel.pretrained().predict(tokenise(text))
    words = [token.text.strip() for token in prediction.probabilities if token != END and token.text.strip()]
    return words[:count]


def add_arguments(parser: argparse.ArgumentParser) -> None:
    parser.add_argument("text", help="what the customer has typed so far")


def run(args: argparse.Namespace) -> int:
    print(f"{args.text} ... " + " | ".join(suggestions(args.text)))
    return 0
