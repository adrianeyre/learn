"""Closing time: descale the kitchen. Run with: python -m cafe.closing"""

from cafe.kitchen import NEEDS_DESCALING, descale_all

for line in descale_all(NEEDS_DESCALING):
    print(line)
print("Kitchen closed")
