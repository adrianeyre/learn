"""python -m cafe draw GRAPH: print a graph as a Mermaid diagram (Lesson 1)."""

import importlib

HELP = "print a graph as a Mermaid diagram, such as: draw receipt"


def add_arguments(parser) -> None:
    parser.add_argument("graph", help="the graph's file in cafe/, without .py")


def run(args) -> None:
    graph = importlib.import_module(f"cafe.{args.graph}").build()
    print(graph.get_graph().draw_mermaid().strip())
