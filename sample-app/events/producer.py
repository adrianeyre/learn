"""Sends 'order placed' events to Kafka (Kafka › Producers).

    python -m events.producer --count 5
    python -m events.producer --count 3 --customer Ali   # every order keyed "Ali"

Settings: KAFKA_BOOTSTRAP_SERVERS (default localhost:9094 from your computer,
kafka:9092 inside Docker Compose).
"""

from __future__ import annotations

import argparse
import os
import sys
import time

from confluent_kafka import Producer

from .orders import TOPIC, random_order


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Send 'order placed' events to Kafka.")
    parser.add_argument("--count", type=int, default=5, help="how many orders to send (0 = keep going)")
    parser.add_argument("--interval", type=float, default=0.0, help="seconds to wait between orders")
    parser.add_argument("--topic", default=TOPIC)
    parser.add_argument("--customer", help="send every order from this customer (the key), e.g. Ali")
    args = parser.parse_args(argv)

    producer = Producer(
        {
            "bootstrap.servers": os.environ.get("KAFKA_BOOTSTRAP_SERVERS", "localhost:9094"),
            "client.id": "cafe-till",
            # Wait for every in-sync replica, and never write an order twice (Kafka › Delivery Guarantees).
            "acks": "all",
            "enable.idempotence": True,
        }
    )
    failures = 0

    def delivered(err, msg):
        nonlocal failures
        if err is not None:
            failures += 1
            print(f"✗ not delivered: {err}", file=sys.stderr, flush=True)
        else:
            print(f"✓ order placed → {msg.topic()} partition {msg.partition()} offset {msg.offset()}", flush=True)

    sent = 0
    while args.count == 0 or sent < args.count:
        order = random_order(customer=args.customer)
        producer.produce(args.topic, key=order.key, value=order.to_bytes(), on_delivery=delivered)
        producer.poll(0)
        sent += 1
        if args.interval:
            time.sleep(args.interval)
    remaining = producer.flush(30)
    return 1 if failures or remaining else 0


if __name__ == "__main__":
    sys.exit(main())
