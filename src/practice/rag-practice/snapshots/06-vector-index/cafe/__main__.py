"""The command line: python -m cafe COMMAND. Run python -m cafe --help for the list.

Each command is a function that adds its own options and says what to run.
"""

import argparse
import sys
from pathlib import Path

from cafe import index
from cafe.assistant import ask, ask_model_only, ask_with_files
from cafe.chunking import OVERLAP, SIZE, STRATEGIES, STRATEGY, chunk
from cafe.documents import parse
from cafe.ingest import ingest
from cafe.search import TOP_K, search
from practice_model import DIMENSIONS, ContextWindowError, count_tokens, embed, model_name, tokenize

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


def chunks_command(commands):
    p = commands.add_parser("chunks", help="split one document into chunks")
    p.add_argument("file")
    p.add_argument("--strategy", choices=STRATEGIES, default=STRATEGY)
    p.add_argument("--size", type=int, default=SIZE, help=f"the most tokens in a chunk (default {SIZE})")
    p.add_argument("--overlap", type=int, default=OVERLAP, help=f"tokens of overlap (default {OVERLAP})")

    def run(args):
        doc = parse(Path(args.file).name, Path(args.file).read_text(encoding="utf-8"))
        found = chunk(doc, args.strategy, args.size, args.overlap)
        for c in found:
            print(f"── {c.id} ({count_tokens(c.text)} tokens)")
            print(c.text)
        print(f"{len(found)} chunks")

    p.set_defaults(run=run)


def embed_command(commands):
    p = commands.add_parser("embed", help="show the embedding of some text")
    p.add_argument("text")

    def run(args):
        vector = embed(args.text)
        print(f"{model_name()}, {len(vector)} dimensions (the ones that aren't 0)")
        for name, value in zip(DIMENSIONS, vector):
            if value:
                print(f"  {name:<10}{value:>7.2f}")

    p.set_defaults(run=run)


def ingest_command(commands):
    p = commands.add_parser("ingest", help="chunk and embed the documents, and store them in index.json")
    p.set_defaults(run=lambda args: print(ingest()))


def search_command(commands):
    p = commands.add_parser("search", help="find the chunks for a question")
    p.add_argument("question")
    p.add_argument("-k", type=int, default=TOP_K, help=f"how many chunks (default {TOP_K})")

    def run(args):
        print(f"vector search, top {args.k}")
        for n, (c, score) in enumerate(search(args.question, args.k), 1):
            print(f"{n}  {score:>6.3f}  {c.id:<36}{one_line(c.text, 50)}")

    p.set_defaults(run=run)


def ask_command(commands):
    p = commands.add_parser("ask", help="ask the café a question")
    p.add_argument("question")
    p.add_argument("--no-retrieval", action="store_true", help="send the question to the model on its own")
    p.add_argument("--context", nargs="+", metavar="FILE", help="paste whole files into the prompt instead")

    def run(args):
        try:
            if args.no_retrieval:
                print(ask_model_only(args.question))
                return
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
    chunks_command,
    embed_command,
    ingest_command,
    search_command,
    ask_command,
]


def main(argv=None):
    parser = argparse.ArgumentParser(prog="python -m cafe", description="Ask the Café: answers from the café's documents.")
    commands = parser.add_subparsers(dest="command", required=True, metavar="COMMAND")
    for add in COMMANDS:
        add(commands)
    args = parser.parse_args(argv)
    try:
        args.run(args)
    except index.IndexProblem as problem:
        sys.exit(f"error: {problem}")


if __name__ == "__main__":
    main()
