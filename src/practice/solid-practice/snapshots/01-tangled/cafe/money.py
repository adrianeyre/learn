"""Money is counted in pence, so sums never have rounding errors."""


def pounds(pence):
    """1250 -> '£12.50'"""
    return f"£{pence // 100}.{pence % 100:02d}"


def pence(text):
    """'12.50' -> 1250"""
    return round(float(text) * 100)
