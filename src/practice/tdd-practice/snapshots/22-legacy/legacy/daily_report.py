# The café's end-of-day report. Written years ago, never tested, and everyone is scared to touch it.
import csv

f = open("data/sales.csv")
rows = list(csv.reader(f))
f.close()
total = 0
drinks = 0
cards = {}
for r in rows[1:]:
    total = total + float(r[3])
    drinks = drinks + int(r[2])
    if r[1] != "":
        if r[1] in cards:
            cards[r[1]] = cards[r[1]] + int(r[2])
        else:
            cards[r[1]] = int(r[2])
print("LEARN CAFE - END OF DAY")
print("Drinks sold: " + str(drinks))
print("Takings: £" + str(round(total, 2)))
best = ""
most = 0
for c in cards:
    if cards[c] > most:
        most = cards[c]
        best = c
print("Loyalty cards used: " + str(len(cards)))
print("Best customer: " + best + " (" + str(most) + " drinks)")
