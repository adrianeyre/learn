class Inbox:
    """Remembers which events a part has already handled, so handling the same event twice does nothing.

    That makes the part an idempotent consumer: one delivery or ten, the result is the same. A real system keeps
    the handled ids in its database, saved in the same transaction as the work itself; here they're kept in memory.
    """

    def __init__(self, name):
        self.name = name
        self.handled = set()

    def first_time(self, event):
        if event.id in self.handled:
            print(f"{self.name}: already handled {event.id}, skipping it")
            return False
        self.handled.add(event.id)
        return True
