"""An Anti-Corruption Layer: the café's Supplier port, translated into SupplyCo's TradeLink and back.

SupplyCo's product codes, cases, DDMMYYYY dates and one-letter replies stop here. Nothing inside the café sees them,
and if SupplyCo change their client, this is the only file that changes.
"""

from datetime import date, timedelta
from math import ceil

from supplyco.tradelink import TL_SUBMIT

from cafe.supplies import Confirmation, Status, SupplierRefused

ACCOUNT = "LEARN01"
# Each Ingredient's SupplyCo product code, and how many of the café's Packs come in one SupplyCo case.
SUPPLYCO_CODES = {
    "milk": ("MLK-WH-2L", 6),
    "coffee": ("COF-BN-1K", 4),
    "tea": ("TEA-BG-80", 10),
    "croissant": ("PST-CR-12", 1),
}
STATUSES = {"A": Status.CONFIRMED, "H": Status.AWAITING_APPROVAL}
DAYS_TO_DELIVER = 2


class SupplyCoSupplier:
    def __init__(self, account=ACCOUNT, today=date.today, submit=TL_SUBMIT):
        self.account = account
        self.today = today
        self.submit = submit

    def send(self, purchase_order):
        code, packs_per_case = SUPPLYCO_CODES[purchase_order.ingredient]
        cases = ceil(purchase_order.packs / packs_per_case)
        deliver_on = (self.today() + timedelta(days=DAYS_TO_DELIVER)).strftime("%d%m%Y")
        reply = self.submit(self.account, code, cases, deliver_on)
        if reply["RC"] not in STATUSES:
            raise SupplierRefused(f"SupplyCo refused {purchase_order} of {purchase_order.ingredient}: {reply['MSG']}")
        return Confirmation(reply["PO_NO"], STATUSES[reply["RC"]])
