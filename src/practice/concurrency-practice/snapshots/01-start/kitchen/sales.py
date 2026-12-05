"""python -m kitchen.sales: add up a year of sales on each of the café's four tills.

Unlike brewing, this is real work: pure arithmetic, so the CPU is busy the whole time.
"""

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


def main() -> None:
    with stopwatch(f"{len(TILLS)} tills"):
        totals = [till_total(till) for till in TILLS]
    for till, total in zip(TILLS, totals, strict=True):
        print(f"Till {till}: {pounds(total)}")
    print(f"All tills: {pounds(sum(totals))}")


if __name__ == "__main__":
    main()
