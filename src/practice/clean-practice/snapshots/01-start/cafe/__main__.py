import argparse
from cafe import loyalty
from cafe.receipts import calc


def main():
    ap = argparse.ArgumentParser(prog="python -m cafe", description="Print a Learn Café receipt.")
    ap.add_argument("items", nargs="+", help="what was ordered, such as latte or scone=2")
    ap.add_argument("--discount", help="STUDENT or STAFF")
    ap.add_argument("--card", help="a loyalty card number: try LC-0001, Sam's card")
    ap.add_argument("--kitchen", action="store_true", help="print the kitchen ticket instead")
    a = ap.parse_args()
    o = {}
    for i in a.items:
        if "=" in i:
            n, q = i.split("=")
            try:
                q = int(q)
            except Exception:
                q = 1
        else:
            n, q = i, 1
        o[n] = o.get(n, 0)+q
    c = loyalty.new("LC-0001", "Sam"); c.s = 8   # Sam's card, for trying things out
    print(calc(o, a.discount, a.card, a.kitchen))


main()
