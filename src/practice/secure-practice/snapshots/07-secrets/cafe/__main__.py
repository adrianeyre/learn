"""Run the café's API from a terminal.

python -m cafe serve [--port 8000]   serve the API on this computer only (http://127.0.0.1:8000)

It needs a secret key in the CAFE_SECRET_KEY environment variable (see cafe/tokens.py).
"""

import argparse
import sys

import uvicorn

from cafe import tokens

# 127.0.0.1 means "this computer only". The café has security weaknesses on purpose, so nothing else on your
# network may ever reach it.
LOCAL = "127.0.0.1"


def main():
    parser = argparse.ArgumentParser(prog="python -m cafe")
    parser.add_argument("command", choices=["serve"])
    parser.add_argument("--host", default=LOCAL, help="only 127.0.0.1 (or localhost) is allowed")
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    if args.host not in (LOCAL, "localhost"):
        sys.exit(
            f"Refusing to listen on {args.host}. This café has security weaknesses on purpose, so it only listens "
            f"on {LOCAL}, where nothing but this computer can reach it. Only ever attack your own local copy."
        )
    try:
        tokens.secret_key()
    except tokens.MissingSecretKey as problem:
        sys.exit(f"Refusing to start. {problem}")
    uvicorn.run("cafe.app:app", host=LOCAL, port=args.port)


main()
