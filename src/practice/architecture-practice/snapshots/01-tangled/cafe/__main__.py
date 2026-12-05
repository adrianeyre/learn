"""Run the café: python -m cafe up"""

import argparse

from cafe.app import serve_forever


def main():
    parser = argparse.ArgumentParser(prog="python -m cafe", description="The Learn Café's ordering app.")
    commands = parser.add_subparsers(dest="command", required=True)
    up = commands.add_parser("up", help="start the café on this computer")
    up.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    if args.command == "up":
        serve_forever(args.port)


if __name__ == "__main__":
    main()
