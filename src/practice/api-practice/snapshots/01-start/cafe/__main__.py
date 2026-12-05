"""Serve the café's API on your own computer: python -m cafe serve [--port 8000]"""

import argparse

import uvicorn


def main():
    parser = argparse.ArgumentParser(prog="python -m cafe")
    parser.add_argument("command", choices=["serve"])
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    # 127.0.0.1 means "this computer only": nothing else on your network can reach it.
    uvicorn.run("cafe.app:app", host="127.0.0.1", port=args.port)


main()
