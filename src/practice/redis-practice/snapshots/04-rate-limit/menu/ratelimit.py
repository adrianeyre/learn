"""Rate limiters for the café's API: each client may make LIMIT requests every WINDOW seconds.

Each one returns (allowed, remaining): whether this request may go ahead, and how many more the client has left.
"""

import time
import uuid

LIMIT = 5  # requests…
WINDOW = 10  # …every 10 seconds


def fixed_window(r, client):
    """Counts requests in fixed 10-second windows (12:00:00 to 12:00:09, then 12:00:10 to 12:00:19, …).

    One counter per client per window, such as ratelimit:fixed:till-1:179632865. INCR adds one and returns the new
    count; the first request in a window also sets the counter to expire when the window ends.
    """
    window = int(time.time()) // WINDOW
    key = f"ratelimit:fixed:{client}:{window}"
    count = r.incr(key)
    if count == 1:
        r.expire(key, WINDOW)
    return count <= LIMIT, max(LIMIT - count, 0)


def sliding_window(r, client):
    """Counts the requests in the last 10 seconds, whenever you ask, so there's no burst at a window's edge.

    One sorted set per client, such as ratelimit:sliding:till-1, holding a member for every request, scored by
    the time it came in. Every request counts, even refused ones, so a client that keeps trying stays blocked.
    """
    key = f"ratelimit:sliding:{client}"
    now = time.time()
    pipe = r.pipeline()  # MULTI … EXEC: the four commands run together, with nothing in between
    pipe.zremrangebyscore(key, 0, now - WINDOW)  # forget requests older than the window
    pipe.zadd(key, {str(uuid.uuid4()): now})  # remember this one
    pipe.zcard(key)  # count what's left
    pipe.expire(key, WINDOW)  # tidy up once the client goes quiet
    _, _, count, _ = pipe.execute()
    return count <= LIMIT, max(LIMIT - count, 0)
