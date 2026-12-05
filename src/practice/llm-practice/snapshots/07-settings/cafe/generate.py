"""python -m cafe generate "PROMPT": the base model writes text one token at a time.

At each step it predicts the next token, chooses one with the sampling settings, adds it to the text and goes
again, until it chooses the end of the text or reaches --max-tokens.
"""

from __future__ import annotations

import argparse

from practice_model import END, BaseModel

from .settings import SETTINGS

HELP = "Write text after a prompt, one token at a time."


def add_arguments(parser: argparse.ArgumentParser) -> None:
    parser.add_argument("prompt", help="the text to continue")
    parser.add_argument("--temperature", type=float, default=1.0, help="0 always takes the likeliest (default 1)")
    parser.add_argument("--top-p", type=float, default=1.0, help="keep only the likeliest tokens adding up to this")
    parser.add_argument("--seed", type=int, default=0, help="starts the random choices (default 0)")
    parser.add_argument("--max-tokens", type=int, default=20, help="stop after this many tokens (default 20)")
    parser.add_argument("--task", choices=sorted(SETTINGS), help="use the sampling settings chosen for this task")
    parser.add_argument("--steps", action="store_true", help="show every step: the token chosen and its chance")


def run(args: argparse.Namespace) -> int:
    if args.task:
        args.temperature, args.top_p = SETTINGS[args.task].temperature, SETTINGS[args.task].top_p
        print(f"Task {args.task}: temperature {args.temperature}, top-p {args.top_p}")
    model = BaseModel.pretrained()
    steps = model.generate(
        args.prompt, temperature=args.temperature, top_p=args.top_p, seed=args.seed, max_tokens=args.max_tokens
    )
    if args.steps:
        for number, step in enumerate(steps, start=1):
            chosen = "(end of text)" if step.chosen == END else step.chosen.show()
            print(f"{number:>2}. {chosen:<16} {step.probability:>4.0%} of {len(step.prediction.probabilities)} choices")
    print(args.prompt + BaseModel.text_of(steps))
    return 0
