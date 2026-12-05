"""python -m cafe [SALES_FILE]: print the daily sales report (data/sales.csv unless you name another file)."""

import sys

from cafe.report import daily_report

daily_report(sys.argv[1] if len(sys.argv) > 1 else "data/sales.csv")
