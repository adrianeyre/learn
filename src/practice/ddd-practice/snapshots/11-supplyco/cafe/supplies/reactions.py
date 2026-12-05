"""What Supplies does when something happens elsewhere in the café."""

from datetime import date, timedelta

from supplyco.tradelink import TL_SUBMIT

from cafe.supplies.restocking import plan_restock

ACCT = "LEARN01"
PRD_CDES = {"milk": "MLK-WH-2L", "coffee": "COF-BN-1K", "tea": "TEA-BG-80", "croissant": "PST-CR-12"}
UNITS_PER_CS = {"milk": 6, "coffee": 4, "tea": 10, "croissant": 1}


class SuppliesReactions:
    def __init__(self, stockroom, catalogue):
        self.stockroom = stockroom
        self.catalogue = catalogue
        self.po_nos = {}
        self.rcs = {}

    def when_order_placed(self, event):
        """Supplies' reaction to an OrderPlaced event: use the Ingredients, then restock anything running low."""
        self.stockroom.use(dict(event.menu_items))
        for purchase_order in plan_restock(self.stockroom, self.catalogue):
            qty_cs = -(-purchase_order.packs // UNITS_PER_CS[purchase_order.ingredient])
            dlv_dt = (date.today() + timedelta(days=2)).strftime("%d%m%Y")
            result = TL_SUBMIT(ACCT, PRD_CDES[purchase_order.ingredient], qty_cs, dlv_dt)
            if result["RC"] == "E":
                raise RuntimeError("TL_SUBMIT failed: " + result["MSG"])
            self.stockroom.record(purchase_order)
            self.po_nos[purchase_order.ingredient] = result["PO_NO"]
            self.rcs[purchase_order.ingredient] = result["RC"]
