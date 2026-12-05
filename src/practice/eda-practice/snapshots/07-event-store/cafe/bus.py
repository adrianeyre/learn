from collections import Counter, deque


class NoHandler(Exception):
    pass


class MessageBus:
    """Carries the café's messages.

    Every event is saved in the event store before it is delivered.

    send(command)   gives a command to the one part that handles it, and fails if there isn't one.
    publish(event)  gives an event to every part that subscribed to it, which may be none.

    Events wait in a queue and are delivered one at a time, in the order they were published, so an event
    published while another is being handled waits its turn.
    """

    def __init__(self, store):
        self.store = store
        self.handlers = {}
        self.subscribers = {}
        self.waiting = deque()
        self.delivering = False
        self.delivered = Counter()  # (event name, subscriber name) → how many delivered

    # ---- commands: exactly one handler -------------------------------------------------------
    def handle(self, command_type, name, handler):
        if command_type in self.handlers:
            raise ValueError(f"{command_type.__name__} already has a handler: {self.handlers[command_type][0]}")
        self.handlers[command_type] = (name, handler)

    def send(self, command):
        if type(command) not in self.handlers:
            raise NoHandler(f"nobody handles {type(command).__name__}")
        name, handler = self.handlers[type(command)]
        print(f"{name}: received {command}")
        return handler(command)

    # ---- events: any number of subscribers ---------------------------------------------------
    def subscribe(self, event_type, name, handler):
        self.subscribers.setdefault(event_type, []).append((name, handler))

    def publish(self, event):
        self.store.append(event)  # saved first, so the store has every event, in order
        self.waiting.append(event)
        if self.delivering:
            return
        self.delivering = True
        try:
            while self.waiting:
                self.deliver(self.waiting.popleft())
        finally:
            self.delivering = False

    def deliver(self, event):
        for name, handler in self.subscribers.get(type(event), []):
            self.delivered[type(event).__name__, name] += 1
            try:
                handler(event)
            except Exception as error:
                # One part failing doesn't stop the others, or the part that published.
                print(f"✗ {name} failed on {type(event).__name__}: {error}")
