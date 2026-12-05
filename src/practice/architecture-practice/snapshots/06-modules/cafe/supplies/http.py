"""Supplies' routes."""

from cafe.web import Route


def routes(supplies):
    return [Route("GET", "/stock", lambda: (200, supplies.levels()), "supplies")]
