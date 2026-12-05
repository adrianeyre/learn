"""A bus that carries events through Kafka, so each part of the café can run as its own program.

It has the same subscribe and publish as MessageBus, so the till, kitchen, screen, stock room and loyalty scheme
don't change at all. Only how an event travels does:

    publish(event)   saves it in this part's own event store, then sends it to the Kafka topic for its type,
                     such as cafe.OrderPlaced, keyed by its correlation id so one order's events stay in order
    run()            reads this part's topics as its own consumer group, and hands each event to its handler

Offsets are committed only after the handler has run, so a crash means an event is delivered again, never
lost: at-least-once delivery. The Inbox from Lesson 8 makes that safe.
"""

import json

from confluent_kafka import Consumer, Producer

from cafe.bus import MessageBus
from cafe.store import from_record, to_record
from cafe.upcasters import upcast


def topic_for(event_type):
    return f"cafe.{event_type.__name__}"


class KafkaBus(MessageBus):
    def __init__(self, service, store, dead_letters, servers):
        super().__init__(store, dead_letters=dead_letters)
        self.service = service
        self.servers = servers
        self.producer = None  # made on first use, so parts that never publish don't need one

    def subscribe(self, event_type, name, handler):
        # Each program runs one part of the café, so only that part's subscriptions count here.
        if name == self.service:
            super().subscribe(event_type, name, handler)

    def publish(self, event):
        self.store.append(event, self.current)
        record = to_record(event)
        if self.producer is None:
            self.producer = Producer(
                {
                    "bootstrap.servers": self.servers,
                    "acks": "all",  # wait until Kafka has safely stored it
                    "enable.idempotence": True,  # Kafka drops a copy if a retry sends it twice
                    "log_level": 3,  # errors only: warnings while Kafka is still starting are retried by themselves
                }
            )
        self.producer.produce(topic_for(type(event)), key=event.correlation_id, value=json.dumps(record))
        self.producer.flush(10)

    def run(self):
        topics = sorted(topic_for(event_type) for event_type in self.subscribers)
        consumer = Consumer(
            {
                "bootstrap.servers": self.servers,
                "group.id": self.service,
                "auto.offset.reset": "earliest",
                "enable.auto.commit": False,
            }
        )
        consumer.subscribe(topics)
        print(f"{self.service}: reading {', '.join(topics)} as consumer group {self.service}", flush=True)
        try:
            while True:
                message = consumer.poll(1.0)
                if message is None:
                    continue
                if message.error():
                    print(f"{self.service}: {message.error()}", flush=True)
                    continue
                self.deliver(from_record(upcast(json.loads(message.value()))))
                consumer.commit(message, asynchronous=False)  # only once it's handled: at-least-once
        finally:
            consumer.close()
