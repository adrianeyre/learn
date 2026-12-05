# The café's end-of-day report. Written years ago without tests; now pinned by a characterisation test,
# with the sums pulled out into a function that has tests of its own.
import csv
from collections import Counter


def summarise(rows):
    """Add up one day of sales rows: time, card, drinks, paid."""
    drinks_by_card = Counter()
    for _, card, drinks, _ in rows:
        if card:
            drinks_by_card[card] += int(drinks)
    best, most = drinks_by_card.most_common(1)[0] if drinks_by_card else ("", 0)
    return {
        "drinks": sum(int(drinks) for _, _, drinks, _ in rows),
        "takings": round(sum(float(paid) for _, _, _, paid in rows), 2),
        "cards": len(drinks_by_card),
        "best": best,
        "most": most,
    }


def main():
    with open("data/sales.csv") as f:
        rows = list(csv.reader(f))[1:]
    day = summarise(rows)
    print("LEARN CAFE - END OF DAY")
    print("Drinks sold: " + str(day["drinks"]))
    print("Takings: £" + str(day["takings"]))
    print("Loyalty cards used: " + str(day["cards"]))
    print("Best customer: " + day["best"] + " (" + str(day["most"]) + " drinks)")


if __name__ == "__main__":
    main()
