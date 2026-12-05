"""Sell tea at the market stall: python -m tea_stall 3"""

import sys

from tea_stall import sell

cups = int(sys.argv[1])
pence, left = sell(cups)
print(f"{cups} cups of tea: £{pence // 100}.{pence % 100:02d}. Tea bags left: {left}")
