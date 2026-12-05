# SupplyCo TradeLink client, version 2.3. Copyright SupplyCo Ltd 2009.
# Supplied as-is to trade customers. DO NOT EDIT: this file is replaced whenever SupplyCo send a new version.

_CATALOGUE = {
    # PRD_CDE: (DESC, UNITS PER CASE)
    "MLK-WH-2L": ("WHOLE MILK 2LTR", 6),
    "COF-BN-1K": ("COFFEE BEANS ARABICA 1KG", 4),
    "TEA-BG-80": ("TEA BAGS 80CT", 10),
    "PST-CR-12": ("CROISSANT FRZN 12PK", 1),
}
_LAST_PO_NO = [41000]


def TL_SUBMIT(ACCT, PRD_CDE, QTY_CS, DLV_DT):
    """SUBMIT A PURCHASE ORDER TO SUPPLYCO.

    ACCT     TRADE ACCOUNT NUMBER
    PRD_CDE  SUPPLYCO PRODUCT CODE
    QTY_CS   QUANTITY IN CASES (SEE UNITS PER CASE)
    DLV_DT   DELIVERY DATE, DDMMYYYY
    RETURNS A DICT. RC: A = ACCEPTED, H = HELD FOR APPROVAL (OVER 10 CASES), E = ERROR (SEE MSG)
    """
    if PRD_CDE not in _CATALOGUE:
        return {"RC": "E", "MSG": "UNKNOWN PRD_CDE " + str(PRD_CDE)}
    if len(str(DLV_DT)) != 8 or not str(DLV_DT).isdigit():
        return {"RC": "E", "MSG": "BAD DLV_DT " + str(DLV_DT)}
    if QTY_CS < 1:
        return {"RC": "E", "MSG": "BAD QTY_CS " + str(QTY_CS)}
    _LAST_PO_NO[0] += 1
    return {
        "RC": "H" if QTY_CS > 10 else "A",
        "PO_NO": "SC%07d" % _LAST_PO_NO[0],
        "PRD_CDE": PRD_CDE,
        "DESC": _CATALOGUE[PRD_CDE][0],
        "QTY_CS": QTY_CS,
        "QTY_UN": QTY_CS * _CATALOGUE[PRD_CDE][1],
        "DLV_DT": DLV_DT,
    }
