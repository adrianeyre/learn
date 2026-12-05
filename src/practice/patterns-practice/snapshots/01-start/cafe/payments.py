"""Card readers for the till."""


class HouseCardReader:
    """The card reader the café has always used. It takes an amount in pence and says yes or no."""

    def __init__(self):
        self.charges = []

    def charge(self, pence):
        self.charges.append(pence)
        return pence <= 10000  # contactless payments go up to £100
