class EventBus:
    """Passes each event to every part that subscribed to it. The part that publishes never knows who's listening."""

    def __init__(self):
        self.subscribers = {}

    def subscribe(self, event_type, name, handler):
        self.subscribers.setdefault(event_type, []).append((name, handler))

    def publish(self, event):
        for name, handler in self.subscribers.get(type(event), []):
            try:
                handler(event)
            except Exception as error:
                # One part failing doesn't stop the others, or the part that published.
                print(f"✗ {name} failed on {type(event).__name__}: {error}")
