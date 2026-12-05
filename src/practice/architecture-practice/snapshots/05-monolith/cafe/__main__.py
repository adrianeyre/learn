"""Run the café: python -m cafe up"""

import argparse

from cafe.app import serve_forever
from cafe.bench import bench
from cafe.presentation.http import ROUTES


def main():
    parser = argparse.ArgumentParser(prog="python -m cafe", description="The Learn Café's ordering app.")
    commands = parser.add_subparsers(dest="command", required=True)
    up = commands.add_parser("up", help="start the café on this computer")
    up.add_argument("--port", type=int, default=8000)
    up.add_argument("--cache-menu", type=int, default=0, metavar="SECONDS", help="keep the menu in memory")
    check = commands.add_parser("bench", help="measure GET /menu, and check a price change shows up")
    check.add_argument("--cache-menu", type=int, default=0, metavar="SECONDS", help="keep the menu in memory")
    check.add_argument("--requests", type=int, default=1000)
    commands.add_parser("routes", help="list every route the café answers")
    args = parser.parse_args()
    if args.command == "up":
        serve_forever(args.port, args.cache_menu)
    elif args.command == "bench":
        bench(args.requests, args.cache_menu)
    elif args.command == "routes":
        print("One process, cafe, serves every route:")
        for method, path, parts in ROUTES:
            print(f"  {method:<5}{path:<21}{parts}")


if __name__ == "__main__":
    main()
