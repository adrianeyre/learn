"""The delivery map: the streets between the café's delivery stops, as a graph."""

# Each street joins two stops, both ways, and takes this many minutes on the delivery bike.
STREETS = [
    ("Café", "Park", 3),
    ("Café", "Library", 4),
    ("Café", "Station", 9),
    ("Park", "Market", 5),
    ("Library", "School", 2),
    ("Library", "Market", 6),
    ("School", "Hospital", 3),
    ("Station", "Hospital", 4),
    ("Market", "Riverside", 4),
    ("Hospital", "Riverside", 2),
    ("Lighthouse", "Old Mill", 5),  # across the river: no street joins these two to the rest
]


def build_map(streets):
    """An adjacency list: each stop -> a list of (next stop, minutes), in the order the streets are listed."""
    graph = {}
    for a, b, minutes in streets:
        graph.setdefault(a, []).append((b, minutes))
        graph.setdefault(b, []).append((a, minutes))
    return graph


DELIVERY_MAP = build_map(STREETS)


def neighbours(graph, stop):
    """The stops one street away from `stop`."""
    return [next_stop for next_stop, _ in graph[stop]]


def fewest_stops(graph, start, goal):
    """The route from start to goal through the fewest stops (breadth-first search), or None."""
    raise NotImplementedError("Lesson 9 builds this: see README.md")


def can_reach(graph, start, goal):
    """Whether any route joins start to goal (depth-first search)."""
    raise NotImplementedError("Lesson 9 builds this: see README.md")


def fastest_route(graph, start, goal):
    """(minutes, route) for the quickest route from start to goal (Dijkstra's algorithm with heapq), or None."""
    raise NotImplementedError("Lesson 9 builds this: see README.md")
