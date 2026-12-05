"""The command line: python -m cafe COMMAND. Run python -m cafe --help for the list.

Each command is a function that adds its own options and says what to run.
"""

import argparse
import json
import sys
from pathlib import Path

from cafe import evals, index
from cafe.assistant import ask, ask_model_only, ask_with_files
from cafe.chunking import OVERLAP, SIZE, STRATEGIES, STRATEGY, chunk
from cafe.documents import parse
from cafe.ingest import ingest
from cafe.prompt import build, fit
from cafe.search import RERANK, SEARCH, TOP_K, search
from practice_model import DIMENSIONS, ContextWindowError, count_tokens, embed, model_name, tokenize

MODES = ("vector", "keyword", "hybrid")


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
    p = commands.add_parser("ingest", help="load, chunk, embed and store the documents in index.json")
    p.add_argument("--rebuild", action="store_true", help="embed every chunk again, from scratch")
    p.set_defaults(run=lambda args: print("\n".join(ingest(rebuild=args.rebuild))))


def show_command(commands):
    p = commands.add_parser("show", help="show one chunk in the index, with its metadata")
    p.add_argument("id")

    def run(args):
        found = next((c for c in index.load()[0] if c.id == args.id), None)
        if found is None:
            sys.exit(f"there's no chunk {args.id} in the index")
        for key in ("id", "source", "heading", "updated", "audience"):
            print(f"{key + ':':<10}{getattr(found, key)}")
        print(f"text:     {one_line(found.text, 200)}")

    p.set_defaults(run=run)


def search_command(commands):
    p = commands.add_parser("search", help="find the chunks for a question")
    p.add_argument("question")
    p.add_argument("-k", type=int, default=TOP_K, help=f"how many chunks (default {TOP_K})")
    p.add_argument("--mode", choices=MODES, default=SEARCH)
    p.add_argument("--rerank", action=argparse.BooleanOptionalAction, default=RERANK)
    p.add_argument("--as", dest="audience", choices=("customer", "staff"), default="customer")

    def run(args):
        print(f"{args.mode}{', re-ranked' if args.rerank else ''}, top {args.k}")
        for n, (c, score) in enumerate(search(args.question, args.k, args.mode, args.rerank, args.audience), 1):
            print(f"{n}  {score:>6.3f}  {c.id:<36}{one_line(c.text, 50)}")

    p.set_defaults(run=run)


def prompt_command(commands):
    p = commands.add_parser("prompt", help="show the prompt the model would get")
    p.add_argument("question")
    p.add_argument("--as", dest="audience", choices=("customer", "staff"), default="customer")

    def run(args):
        chunks = fit([c for c, _ in search(args.question, audience=args.audience)])
        for message in build(args.question, chunks):
            print(f"── {message['role']}")
            print(message["content"])

    p.set_defaults(run=run)


def ask_command(commands):
    p = commands.add_parser("ask", help="ask the café a question")
    p.add_argument("question")
    p.add_argument("--no-retrieval", action="store_true", help="send the question to the model on its own")
    p.add_argument("--context", nargs="+", metavar="FILE", help="paste whole files into the prompt instead")
    p.add_argument("--show-steps", action="store_true", help="say what happens at each step")
    p.add_argument("--as", dest="audience", choices=("customer", "staff"), default="customer")

    def run(args):
        try:
            if args.no_retrieval:
                print(ask_model_only(args.question))
                return
            if args.context:
                print(ask_with_files(args.question, [Path(f).read_text(encoding="utf-8") for f in args.context]))
                return
            answer = ask(args.question, args.audience)
        except ContextWindowError as error:
            sys.exit(f"error: {error}")
        if args.show_steps:
            print("\n".join(answer.steps) + "\n")
        if answer.problems:
            print(f"Draft answer: {answer.draft}")
            print("Citation check failed:")
            print("\n".join(f"  {p}" for p in answer.problems) + "\n")
        print(answer.text)
        if answer.sources:
            print("\nSources:")
            print("\n".join(f"  {s}" for s in answer.sources))

    p.set_defaults(run=run)


def evals_command(commands):
    p = commands.add_parser("evals", help="measure retrieval or answers")
    p.add_argument("what", choices=("retrieval", "answers", "judge"))
    p.add_argument("-k", type=int, default=TOP_K, help=f"retrieval: how many chunks count (default {TOP_K})")
    p.add_argument("--chunking", choices=STRATEGIES, default=STRATEGY, help="retrieval: how to chunk")
    p.add_argument("--size", type=int, default=SIZE, help="retrieval: the most tokens in a chunk")
    p.add_argument("--mode", choices=MODES, default=SEARCH, help="retrieval: how to search")
    p.add_argument("--rerank", action=argparse.BooleanOptionalAction, default=RERANK, help="retrieval: re-rank")
    p.add_argument("--question", help="judge: the question")
    p.add_argument("--answer", help="judge: the answer to grade")

    def run(args):
        if args.what == "retrieval":
            results, summary = evals.evaluate_retrieval(args.k, args.chunking, args.size, args.mode, args.rerank)
            how = f"{args.mode}{', re-ranked' if args.rerank else ''}"
            print(f"{len(results)} questions, chunking: {args.chunking}, search: {how}")
            print(f"{'question':<52}{'first':>6}{'recall':>8}{'precision':>11}")
            for r in results:
                print(f"{one_line(r.question, 50):<52}{r.first or '-':>6}{r.recall:>8.2f}{r.precision:>11.2f}")
            print()
            for name, value in summary.items():
                print(f"{name:<13}{value:.2f}")
        elif args.what == "answers":
            results = evals.evaluate_answers()
            for r in results:
                print(f"{'✓' if not r.failures else '✗'} {r.question}")
                print("\n".join(f"    {failure}" for failure in r.failures))
            passed = sum(not r.failures for r in results)
            print(f"\n{passed} of {len(results)} passed")
            if passed < len(results):
                sys.exit(1)
        else:
            chunks = [c for c, _ in search(args.question)]
            print(json.dumps(evals.judge(args.question, chunks, args.answer), indent=2))

    p.set_defaults(run=run)


COMMANDS = [
    tokens_command,
    chunks_command,
    embed_command,
    ingest_command,
    show_command,
    search_command,
    prompt_command,
    ask_command,
    evals_command,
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
