"""The delivery map: the streets between the café's delivery stops, as a graph."""

import heapq
from collections import deque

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
    came_from = {start: None}  # each stop we've reached -> the stop we reached it from
    waiting = deque([start])  # a queue: stops one street away are all visited before stops two streets away
    while waiting:
        stop = waiting.popleft()
        if stop == goal:
            return _route_to(goal, came_from)
        for next_stop in neighbours(graph, stop):
            if next_stop not in came_from:
                came_from[next_stop] = stop
                waiting.append(next_stop)
    return None


def can_reach(graph, start, goal):
    """Whether any route joins start to goal (depth-first search)."""
    seen = {start}
    to_visit = [start]  # a stack: follow one street as far as it goes before trying the next
    while to_visit:
        stop = to_visit.pop()
        if stop == goal:
            return True
        for next_stop in neighbours(graph, stop):
            if next_stop not in seen:
                seen.add(next_stop)
                to_visit.append(next_stop)
    return False


def fastest_route(graph, start, goal):
    """(minutes, route) for the quickest route from start to goal (Dijkstra's algorithm with heapq), or None."""
    best = {start: 0}  # the quickest time found so far to each stop
    came_from = {start: None}
    waiting = [(0, start)]  # a heap: the stop with the quickest time so far always comes out first
    done = set()
    while waiting:
        minutes, stop = heapq.heappop(waiting)
        if stop in done:
            continue
        if stop == goal:
            return minutes, _route_to(goal, came_from)
        done.add(stop)
        for next_stop, street in graph[stop]:
            time = minutes + street
            if time < best.get(next_stop, float("inf")):
                best[next_stop] = time
                came_from[next_stop] = stop
                heapq.heappush(waiting, (time, next_stop))
    return None


def fastest_route_without_heap(graph, start, goal):
    """fastest_route again, but finding the next stop by checking every stop not yet done, instead of a heap."""
    best = {stop: float("inf") for stop in graph}
    best[start] = 0
    came_from = {start: None}
    not_done = dict.fromkeys(graph)  # the stops not yet done, in map order
    while not_done:
        stop = min(not_done, key=best.get)  # looks at every stop not yet done: slow on a big map
        if best[stop] == float("inf"):
            return None
        if stop == goal:
            return best[stop], _route_to(goal, came_from)
        del not_done[stop]
        for next_stop, street in graph[stop]:
            if best[stop] + street < best[next_stop]:
                best[next_stop] = best[stop] + street
                came_from[next_stop] = stop
    return None


def _route_to(goal, came_from):
    route = [goal]
    while came_from[route[-1]] is not None:
        route.append(came_from[route[-1]])
    return route[::-1]
