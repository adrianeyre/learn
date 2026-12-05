"""Tells other services that something happened, by POSTing an event to each one's /events.

This sends each event once, and gives up if a service can't be reached. A real café would keep events in an outbox
and keep trying until each one is delivered: the Event-Driven Architecture Course shows how."""

import json
import urllib.request


class Publisher:
    def __init__(self, subscriber_urls):
        self.subscriber_urls = subscriber_urls

    def publish(self, event_type, data):
        body = json.dumps({"type": event_type, **data}).encode()
        for url in self.subscriber_urls:
            request = urllib.request.Request(url + "/events", data=body, method="POST",
                                             headers={"Content-Type": "application/json"})
            try:
                urllib.request.urlopen(request, timeout=1).close()
            except OSError:
                print(f"cafe     couldn't send {event_type} to {url}", flush=True)
