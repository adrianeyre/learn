"""Lesson 7: an abstract base class can't be made, and nor can a subclass that skips an abstract method.

Run it from the top of the repository: python -m examples.abstract_classes
"""

from cafe.payments import PaymentMethod


class Cheque(PaymentMethod):
    """Someone started adding cheques, but hasn't written pay() yet."""


for make in (PaymentMethod, Cheque):
    try:
        make()
    except TypeError as error:
        print(error)
