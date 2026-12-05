"""python -m kitchen.rush: the Saturday rush. Four baristas each pour five lattes from the same milk stock.

    python -m kitchen.rush               each pour takes 0.1 seconds
    python -m kitchen.rush --pour 0      pour instantly
"""

import argparse
import threading

from kitchen.stock import POUR_SECONDS, Stock

BARISTAS = 4
LATTES_EACH = 5
MILK = 40


def rush(pour_seconds: float = POUR_SECONDS) -> int:
    """Run the rush, and return how much milk the stock count says is left."""
    stock = Stock({"milk": MILK}, pour_seconds=pour_seconds)

    def barista() -> None:
        for _ in range(LATTES_EACH):
            stock.take("milk")

    threads = [threading.Thread(target=barista) for _ in range(BARISTAS)]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()
    return stock.left("milk")


def main() -> None:
    parser = argparse.ArgumentParser(prog="python -m kitchen.rush")
    parser.add_argument("--pour", type=float, default=POUR_SECONDS, help="seconds each pour takes")
    args = parser.parse_args()
    poured = BARISTAS * LATTES_EACH
    left = rush(args.pour)
    print(f"{BARISTAS} baristas poured {LATTES_EACH} lattes each: {poured} portions of milk used")
    print(f"Milk left: {left} of {MILK} (it should be {MILK - poured})")
    print(f"Lost updates: {left - (MILK - poured)}")


if __name__ == "__main__":
    main()
