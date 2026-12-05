"""Adapters: the outside of the hexagon.

Driving adapters, such as the command line, call into the café. Driven adapters, such as the Order stores, are
called by it through its ports. The café's domain never imports anything from here.
"""
