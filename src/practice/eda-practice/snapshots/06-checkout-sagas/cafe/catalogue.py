from cafe.messages import Command, Event


def every_subclass(cls):
    for sub in cls.__subclasses__():
        if sub.__module__ == "cafe.messages":  # the main café's messages, not the checkout's
            yield sub
        yield from every_subclass(sub)


def print_catalogue(bus):
    """Lists every command and event, and which parts of the café receive it."""
    print("Commands (exactly one handler each)")
    for command in every_subclass(Command):
        handler = bus.handlers.get(command)
        print(f"  {command.__name__:<15} → {handler[0] if handler else '(nobody yet)'}")
    print("Events (any number of subscribers)")
    for event in every_subclass(Event):
        names = list(dict.fromkeys(name for name, _ in bus.subscribers.get(event, [])))
        print(f"  {event.__name__:<15} → {', '.join(names) if names else '(nobody yet)'}")
