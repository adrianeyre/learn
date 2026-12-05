from collections import Counter, deque


class NoHandler(Exception):
    pass


class MessageBus:
    """Carries the café's messages.

    send(command)   gives a command to the one part that handles it, and fails if there isn't one.
    publish(event)  gives an event to every part that subscribed to it, which may be none.

    Events wait in a queue and are delivered one at a time, in the order they were published, so an event
    published while another is being handled waits its turn.

    Every event is saved in the event store before it is delivered, with a correlation id and a causation id so
    one flow can be followed through the café. A delivery that fails is kept as a dead letter, to try again later.

    A real broker can't always deliver every message exactly once, in order. To practise for that, deliver can be:
        in-order       each event once, in the order it was published (the default)
        twice          each event is delivered twice, as at-least-once delivery sometimes does
        newest-first   an event published while another is being delivered jumps the queue
    """

    def __init__(self, store, deliver="in-order", dead_letters=None):
        self.store = store
        self.deliver_mode = deliver
        self.dead_letters = dead_letters
        self.handlers = {}
        self.subscribers = {}
        self.waiting = deque()
        self.delivering = False
        self.current = None  # the event being handled right now, which causes any event published meanwhile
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
        self.store.append(event, self.current)  # saved first, so the store has every event, in order
        if self.delivering and self.deliver_mode == "newest-first":
            print(f"bus: delivering {event.id} {type(event).__name__} before the events waiting ahead of it")
            self.deliver(event)
            return
        self.waiting.append(event)
        self.deliver_waiting()

    def deliver_waiting(self):
        if self.delivering:
            return
        self.delivering = True
        try:
            while self.waiting:
                event = self.waiting.popleft()
                self.deliver(event)
                if self.deliver_mode == "twice":
                    print(f"bus: delivering {event.id} {type(event).__name__} again")
                    self.deliver(event)
        finally:
            self.delivering = False

    def deliver(self, event):
        for name, handler in self.subscribers.get(type(event), []):
            self.delivered[type(event).__name__, name] += 1
            try:
                self.call(handler, event)
            except Exception as error:
                # One part failing doesn't stop the others, or the part that published. The failed delivery is
                # kept as a dead letter, so it isn't lost.
                print(f"✗ {name} failed on {event.id} {type(event).__name__}: {error}. Saved as a dead letter.")
                if self.dead_letters is not None:
                    self.dead_letters.add(event, name, error)

    def call(self, handler, event):
        before, self.current = self.current, event
        try:
            handler(event)
        finally:
            self.current = before

    def retry(self, name, event):
        """Delivers an event again to one part, such as a dead letter's. Raises if it fails again."""
        handler = dict(self.subscribers.get(type(event), []))[name]
        self.call(handler, event)
        self.deliver_waiting()
