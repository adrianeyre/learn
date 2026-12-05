"""python -m kitchen.sales: add up a year of sales on each of the café's four tills.

Unlike brewing, this is real work: pure arithmetic, so the CPU is busy the whole time.

    python -m kitchen.sales              one till after another
    python -m kitchen.sales --threads    a thread for each till
    python -m kitchen.sales --processes  a process for each till
"""

import argparse
import multiprocessing
import threading

from kitchen.timer import stopwatch

TILLS = (1, 2, 3, 4)
SALES_PER_TILL = 3_000_000


def till_total(till: int, sales: int = SALES_PER_TILL) -> int:
    """Add up one till's sales for the year, in pence. Each sale is between £1.50 and £5.49."""
    seed = till
    total = 0
    for _ in range(sales):
        seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648
        total += 150 + seed % 400
    return total


def pounds(pence: int) -> str:
    return f"£{pence / 100:,.2f}"


def one_after_another(sales: int = SALES_PER_TILL) -> list[int]:
    return [till_total(till, sales) for till in TILLS]


def with_threads(sales: int = SALES_PER_TILL) -> list[int]:
    totals = [0] * len(TILLS)  # shared by every thread: each fills in its own slot

    def add_up(slot: int, till: int) -> None:
        totals[slot] = till_total(till, sales)

    threads = [threading.Thread(target=add_up, args=(slot, till)) for slot, till in enumerate(TILLS)]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join()
    return totals


def with_processes(sales: int = SALES_PER_TILL) -> list[int]:
    # Each process is a separate Python, with its own memory and its own GIL, so they can all work at once.
    # Nothing is shared: Pool sends each process its till number and sends back the total.
    with multiprocessing.Pool(processes=len(TILLS)) as pool:
        return pool.starmap(till_total, [(till, sales) for till in TILLS])


def main() -> None:
    parser = argparse.ArgumentParser(prog="python -m kitchen.sales")
    how = parser.add_mutually_exclusive_group()
    how.add_argument("--threads", action="store_true", help="add up each till on its own thread")
    how.add_argument("--processes", action="store_true", help="add up each till in its own process")
    args = parser.parse_args()
    with stopwatch(f"{len(TILLS)} tills"):
        if args.processes:
            totals = with_processes()
        elif args.threads:
            totals = with_threads()
        else:
            totals = one_after_another()
    if args.processes:
        print(f"(The work was done in {len(TILLS)} other processes, so this one hardly worked at all.)")
    for till, total in zip(TILLS, totals, strict=True):
        print(f"Till {till}: {pounds(total)}")
    print(f"All tills: {pounds(sum(totals))}")


if __name__ == "__main__":
    main()
