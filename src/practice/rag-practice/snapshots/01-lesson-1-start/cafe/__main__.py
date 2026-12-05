"""The command line: python -m cafe COMMAND. Run python -m cafe --help for the list.

Each command is a function that adds its own options and says what to run.
"""

import argparse
import sys
from pathlib import Path

from cafe.assistant import ask, ask_with_files
from practice_model import ContextWindowError, count_tokens, tokenize

def one_line(text: str, width: int = 60) -> str:
    flat = " ".join(text.split())
    return flat if len(flat) <= width else flat[: width - 1] + "…"


def tokens_command(commands):
    p = commands.add_parser("tokens", help="count the Practice Model's tokens in files or text")
    p.add_argument("text", nargs="+", help="files, or text in quotes")
    p.add_argument("--show", action="store_true", help="show the tokens too")

    def run(args):
        total = 0
        for item in args.text:
            path = Path(item)
            text = path.read_text(encoding="utf-8") if path.is_file() else item
            total += count_tokens(text)
            print(f"{count_tokens(text):>6}  {item}")
            if args.show:
                print("        " + " | ".join(tokenize(text)))
        if len(args.text) > 1:
            print(f"{total:>6}  total")

    p.set_defaults(run=run)


def ask_command(commands):
    p = commands.add_parser("ask", help="ask the café a question")
    p.add_argument("question")
    p.add_argument("--context", nargs="+", metavar="FILE", help="paste whole files into the prompt instead")

    def run(args):
        try:
            if args.context:
                print(ask_with_files(args.question, [Path(f).read_text(encoding="utf-8") for f in args.context]))
                return
            answer = ask(args.question)
        except ContextWindowError as error:
            sys.exit(f"error: {error}")
        print(answer)

    p.set_defaults(run=run)


COMMANDS = [
    tokens_command,
    ask_command,
]


def main(argv=None):
    parser = argparse.ArgumentParser(prog="python -m cafe", description="Ask the Café: answers from the café's documents.")
    commands = parser.add_subparsers(dest="command", required=True, metavar="COMMAND")
    for add in COMMANDS:
        add(commands)
    args = parser.parse_args(argv)
    args.run(args)


if __name__ == "__main__":
    main()
