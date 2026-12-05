"""Checkout: take payment, reserve the stock, then make the order. If the stock has run out, refund the payment.

That's a saga: a business process made of several steps in different parts, where a step that fails is undone by
a compensating step (here, a refund) instead of a database rollback. It is built two ways, so you can compare them:

    choreography.py    no one is in charge: each part reacts to the event before it
    orchestration.py   one CheckoutSaga tells each part what to do, in order
"""
