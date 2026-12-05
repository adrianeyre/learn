"""Card readers for the till. The till only knows one way to pay: reader.charge(pence), which says yes or no."""


class HouseCardReader:
    """The card reader the café has always used. It takes an amount in pence and says yes or no."""

    def __init__(self):
        self.charges = []

    def charge(self, pence):
        self.charges.append(pence)
        return pence <= 10000  # contactless payments go up to £100


class AcmeCardReader:
    """An adapter: it wraps Acme's terminal so it fits the till, which expects charge(pence)."""

    def __init__(self, terminal):
        self.terminal = terminal

    def charge(self, pence):
        pounds, pence = divmod(pence, 100)
        result = self.terminal.request_payment(f"{pounds}.{pence:02d}", "GBP")
        return result["status"] == "APPROVED"
