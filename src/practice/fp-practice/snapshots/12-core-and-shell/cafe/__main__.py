"""python -m cafe [SALES_FILE ...]: print the sales report (for data/sales.csv unless you name other files)."""

import sys

from cafe.shell import main

main(sys.argv[1:] or ["data/sales.csv"])
