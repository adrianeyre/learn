from collections import deque

# How long each drink takes to make, in minutes.
MINUTES = {"espresso": 1, "latte": 2, "tea": 1}


class WorkQueue:
    """A queue of jobs shared by several workers. Each job goes to exactly one worker: whoever is free first."""

    def __init__(self):
        self.jobs = deque()

    def put(self, job):
        self.jobs.append(job)

    def work(self, workers):
        """Hands out every job, a minute at a time. Returns how many jobs each worker did, and the minutes it took."""
        free_at = {worker: 0 for worker in workers}
        done = {worker: 0 for worker in workers}
        finished = 0
        while self.jobs:
            worker = min(workers, key=lambda w: free_at[w])  # the first one free; ties go in name order
            drink, order_id = self.jobs.popleft()
            print(f"  [{free_at[worker]} min] {worker} takes {drink} (order {order_id})")
            free_at[worker] += MINUTES[drink]
            done[worker] += 1
            finished = max(finished, free_at[worker])
        return done, finished
