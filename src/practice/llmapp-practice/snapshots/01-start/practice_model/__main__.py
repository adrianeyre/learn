"""Talk to the Practice Model directly and see the whole response.

    python -m practice_model "What time do you open?"            the full response, as JSON
    python -m practice_model --system "You are..." "Question"    with a system message first
    python -m practice_model --max-tokens 5 "Question"           stop after 5 tokens
    python -m practice_model --tokens "Is the flapjack vegan?"   how the text splits into tokens
"""

from __future__ import annotations

import argparse
import json

from .remote import connect
from .tokeniser import tokenise


def main() -> None:
    parser = argparse.ArgumentParser(prog="python -m practice_model", description="Talk to the Practice Model.")
    parser.add_argument("prompt", help="what to say to the model")
    parser.add_argument("--system", help="a system message to send first")
    parser.add_argument("--temperature", type=float, default=0.0)
    parser.add_argument("--max-tokens", type=int)
    parser.add_argument("--tokens", action="store_true", help="show how the prompt splits into tokens instead")
    args = parser.parse_args()

    if args.tokens:
        tokens = tokenise(args.prompt)
        print(" | ".join(repr(t) for t in tokens))
        print(f"{len(tokens)} tokens")
        return
    messages = [{"role": "user", "content": args.prompt}]
    if args.system:
        messages.insert(0, {"role": "system", "content": args.system})
    model = connect()
    response = model.chat(messages, temperature=args.temperature, max_tokens=args.max_tokens)
    print(json.dumps(response, indent=2, ensure_ascii=False))


main()
