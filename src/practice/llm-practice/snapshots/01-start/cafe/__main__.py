"""python -m cafe COMMAND ...: one command for each thing the Lessons look at.

Each command is a module in this folder with HELP, add_arguments(parser) and run(args). A command appears here as
soon as its module exists, so later Lessons add commands just by adding a file.
"""

from __future__ import annotations

import argparse
import importlib
import importlib.util
import sys

COMMANDS = [
    "ask",
    "info",
    "menu",
    "tokens",
    "budget",
    "next",
    "generate",
    "suggest",
    "context",
    "embed",
    "nearest",
    "recommend",
    "train",
    "models",
    "cost",
]


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="python -m cafe", description="Try the Practice Model with the Learn Café's \"Ask the Café\" ideas."
    )
    commands = parser.add_subparsers(dest="command", required=True, metavar="COMMAND")
    modules = {}
    for name in COMMANDS:
        if importlib.util.find_spec(f"cafe.{name.replace('-', '_')}") is None:
            continue
        module = importlib.import_module(f"cafe.{name.replace('-', '_')}")
        modules[name] = module
        sub = commands.add_parser(name, help=module.HELP, description=module.HELP)
        module.add_arguments(sub)
    args = parser.parse_args(argv)
    return modules[args.command].run(args) or 0


if __name__ == "__main__":
    sys.exit(main())
