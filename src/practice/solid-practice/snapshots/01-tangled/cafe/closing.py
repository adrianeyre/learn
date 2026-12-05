"""Closing time: descale the kitchen. Run with: python -m cafe.closing"""

from cafe.kitchen import KITCHEN, descale_all

for line in descale_all(KITCHEN):
    print(line)
print("Kitchen closed")
