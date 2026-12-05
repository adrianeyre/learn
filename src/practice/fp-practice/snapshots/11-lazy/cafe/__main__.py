"""python -m cafe [SALES_FILE ...]: print the sales report (for data/sales.csv unless you name other files)."""

import sys

from cafe.report import daily_report

daily_report(*(sys.argv[1:] or ["data/sales.csv"]))
