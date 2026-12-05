"""Loyalty's routes."""

from cafe.web import Route


def routes(loyalty):
    return [Route("GET", "/loyalty/{customer}", lambda customer: (200, loyalty.card(customer)), "loyalty")]
