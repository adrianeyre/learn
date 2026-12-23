"""python -m cafe reset: throw away everything saved in var/ and start the café's day again."""

import shutil

from cafe.shop import VAR

HELP = "delete everything saved in var/ (conversations, memories, orders) and start again"


def add_arguments(parser) -> None:
    pass


def run(args) -> None:
    shutil.rmtree(VAR, ignore_errors=True)
    print("The café is back to the start of the day.")
