"""python -m cafe COMMAND ...: one command for each thing the Lessons look at.

Each command is a small file in cafe/commands/ with HELP, add_arguments(parser) and run(args), and appears here as
soon as its file exists. The files directly in cafe/ hold the LangGraph code; the commands only call it and print.
"""

import argparse
import importlib
import pkgutil
import sys

from . import commands


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="python -m cafe", description="Ask the Café, built with LangGraph.")
    found = parser.add_subparsers(dest="command", required=True, metavar="COMMAND")
    for module_info in pkgutil.iter_modules(commands.__path__):
        module = importlib.import_module(f"cafe.commands.{module_info.name}")
        command = found.add_parser(module_info.name.replace("_", "-"), help=module.HELP, description=module.HELP)
        module.add_arguments(command)
        command.set_defaults(run=module.run)
    args = parser.parse_args(argv)
    return args.run(args) or 0


if __name__ == "__main__":
    sys.exit(main())
