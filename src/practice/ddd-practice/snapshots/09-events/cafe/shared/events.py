"""An event bus: domain events go in, and are handed to whoever has subscribed to them."""


class EventBus:
    """Passes each published event to the handlers subscribed to its type, in the order they subscribed.

    Whoever publishes an event doesn't know who's listening, or whether anyone is.
    """

    def __init__(self):
        self._handlers = {}
        self.published = []

    def subscribe(self, event_type, handler):
        self._handlers.setdefault(event_type, []).append(handler)

    def publish(self, event):
        self.published.append(event)
        for handler in self._handlers.get(type(event), []):
            handler(event)
