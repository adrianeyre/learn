"""Acme Pay's card terminal kit, exactly as Acme supplies it. Don't edit it: it isn't the café's code."""


class AcmeTerminal:
    """Acme's contactless card terminal."""

    def __init__(self):
        self.next_reference = 1

    def request_payment(self, amount, currency):
        """Asks for a payment. amount is a string of pounds, such as "3.20". Returns a dictionary."""
        reference = f"ACME-{self.next_reference:04d}"
        self.next_reference += 1
        if currency != "GBP":
            return {"status": "DECLINED", "reason": "currency not supported", "reference": reference}
        if float(amount) > 100:
            return {"status": "DECLINED", "reason": "over the contactless limit", "reference": reference}
        return {"status": "APPROVED", "reference": reference}
